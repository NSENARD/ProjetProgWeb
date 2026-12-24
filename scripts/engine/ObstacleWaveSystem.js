class ObstacleWaveSystem {
    static MIN_COUNT_PER_WAVE = 10;
    static MAX_COUNT_PER_WAVE = 1000;
    static MAX_GROUP_SIZE = 5;
    static GROUP_STAGGER_MS = 500;
    static MIN_WAVE_DURATION = 20000;
    static MAX_WAVE_DURATION = 60000;
    static WAVE_GAP_DURATION = 3000;
    static RATING_WEIGHTS = { obstaclesDestroyed: 700, damageDealt: 250, distanceTraveled: 50 };
    static RATINGS = [
        { minimum: 700, text: "EXTRA-ORDINARY!" },
        { minimum: 400, text: "AMAZING!" },
        { minimum: 200, text: "GREAT!" },
        { minimum: 75, text: "NICE!" },
        { minimum: 0, text: "WAVE CLEARED!" }
    ];

    constructor(game){
        this._game = game;
        this._level = 1;
        this._remainingCount = this.count;
        this._untilNextSpawn = 0;

        this._lastResult = null;
        this._waveHp = 0;
        this._waveStartStats = { obstaclesDestroyed: 0, distanceTraveled: 0, damageDealt: 0 };
    }

    get game(){ return this._game; }
    get level(){ return this._level; }
    get duration(){
        const growthCoef = ObstacleWaveSystem.MAX_WAVE_DURATION - ObstacleWaveSystem.MIN_WAVE_DURATION;
        const growth = 1 - Math.exp(-(this.level - 1) / 10);
        return ObstacleWaveSystem.MIN_WAVE_DURATION + growthCoef*growth;
    }
    get count(){ 
        return Math.min(
            ObstacleWaveSystem.MIN_COUNT_PER_WAVE + (this._level - 1)*5, 
            ObstacleWaveSystem.MAX_COUNT_PER_WAVE
        ); 
    }
    get remainingCount(){ return this._remainingCount; }
    get frequency(){ return this.count/this.duration; }
    get groupSize(){ return Math.min(this.level + 1, ObstacleWaveSystem.MAX_GROUP_SIZE); }

    get lastResult(){ return this._lastResult; }
    get intermissionProgress(){
        if (!this.lastResult || this.remainingCount !== this.count) return 1;
        return 1 - this._untilNextSpawn / ObstacleWaveSystem.WAVE_GAP_DURATION;
    }

    get playerStats(){
        const { obstaclesDestroyed, damageDealt, distanceTraveled } = this.game.player;
        return { obstaclesDestroyed, damageDealt, distanceTraveled };
    }

    getWaveRating(stats) {
        const weights = ObstacleWaveSystem.RATING_WEIGHTS;
        const maxDistance = Player.STATS.velocity*this.duration/1000;

        const score = Math.round(
            weights.obstaclesDestroyed*clamp(0, stats.obstaclesDestroyed/this.count, 1) +
            weights.damageDealt*clamp(0, stats.damageDealt/Math.max(1, this._waveHp), 1) +
            weights.distanceTraveled*clamp(0, stats.distanceTraveled/maxDistance, 1)
        );
        return ObstacleWaveSystem.RATINGS.find(rating => score >= rating.minimum).text;
    }

    levelUp(){
        const stats = this.playerStats;
        for (const key of Object.keys(stats)) stats[key] -= this._waveStartStats[key];
        const rating = this.getWaveRating(stats);

        this._level++;
        this._remainingCount = this.count;
        this._untilNextSpawn += ObstacleWaveSystem.WAVE_GAP_DURATION;
        this._lastResult = { level: this.level, stats, rating };
        this.game.emit("wave-levelup", this.lastResult);
    }

    get probabilities(){
        if(this.level < 5) return {
            "rocky-meteorite": 1,
            "metallic-meteorite": 0,
            "crystal-meteorite": 0,
            "volcanic-meteorite": 0,
        }
        else if(this.level < 10) return {
            "rocky-meteorite": 0.5,
            "metallic-meteorite": 0.5,
            "crystal-meteorite": 0,
            "volcanic-meteorite": 0,
        }
        else if(this.level < 15) return {
            "rocky-meteorite": 0.4,
            "metallic-meteorite": 0.4,
            "crystal-meteorite": 0.2,
            "volcanic-meteorite": 0,
        }
        else if(this.level < 20) return {
            "rocky-meteorite": 0.3,
            "metallic-meteorite": 0.3,
            "crystal-meteorite": 0.3,
            "volcanic-meteorite": 0.1,
        }
        return {
            "rocky-meteorite": 0.25,
            "metallic-meteorite": 0.25,
            "crystal-meteorite": 0.25,
            "volcanic-meteorite": 0.25,
        }
    }

    spawnNextObstacle() {
        // Snapshot at the first spawn to exclude the intermission from the wave rating.
        if (this.remainingCount === this.count) {
            this._waveStartStats = this.playerStats;
            this._waveHp = 0;
        }

        const index = (this.count - this._remainingCount) % this.groupSize;
        const count = Math.min(this.groupSize, this._remainingCount + index);
        const laneWidth = Game.REFERENCE_WIDTH / count;

        // Use each lane once, in a different order for each group.
        if (index === 0)
            this._lanes = Array.from({ length: count }, (_, i) => i);

        const [lane] = this._lanes.splice(Math.floor(Math.random() * this._lanes.length), 1);
        this.spawnRandomObstacle(lane * laneWidth, laneWidth);
        this._remainingCount--;

        // Keep the next group on schedule even as waves get denser.
        const stagger = Math.min(ObstacleWaveSystem.GROUP_STAGGER_MS, 0.5 / this.frequency);
        this._untilNextSpawn += this._lanes.length > 0
            ? stagger
            : count / this.frequency - index * stagger;
    }

    spawnRandomObstacle(left = 0, width = Game.REFERENCE_WIDTH) {
        const r = Math.random();
        const p = this.probabilities;
        let x = 0;
        let type;
        for(const e in p){
            x += p[e];
            if(r < x){
                type = e;
                break;
            }
        }

        const id = this._game.allocateId();
        const meteoriteClass = Meteorite.CLASSES[type];
        const size = meteoriteClass.DEFAULT_SIZE * (0.5 + Math.random());
        // Keep the entire sprite inside its lane, even for large rocky meteorites.
        const radius = meteoriteClass.DEFAULT_WIDTH * size / 2;

        const obstacle = Meteorite.create(type, {
            id,
            x: left + radius + Math.random() * (width - 2 * radius),
            y: 0,
            level: this.level,
            size,
            vector: [0, 1]
        });

        this._waveHp += obstacle.hp;
        this._game.addEntity(
            obstacle,
            new Sprite(id, `./assets/images/obstacles/${type}.png`),
        );
    }

    update(dt){
        if (dt <= 0) return;
        this._untilNextSpawn -= dt;

        while (this._untilNextSpawn <= 0) {
            if (this._remainingCount === 0) this.levelUp();
            else this.spawnNextObstacle();
        }
    }
}