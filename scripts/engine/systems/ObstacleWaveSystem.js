// scripts/engine/systems/ObstacleWaveSystem.js

// Écrit à la main par Baha Zlitni
class ObstacleWaveSystem {
    static MIN_COUNT_PER_WAVE = 10
    static MAX_COUNT_PER_WAVE = 1000
    static MAX_GROUP_SIZE = 5
    static GROUP_STAGGER_MS = 500
    static MIN_WAVE_DURATION = 20000
    static MAX_WAVE_DURATION = 60000
    static WAVE_GAP_DURATION = 3000
    static RATING_WEIGHTS = { obstaclesDestroyed: 700, damageDealt: 250, distanceTraveled: 50 }
    static RATINGS = [
        { minimum: 700, text: "EXTRA-ORDINARY!", result: "EXTRA_ORDINARY" },
        { minimum: 400, text: "AMAZING!", result: "AMAZING" },
        { minimum: 200, text: "GREAT!", result: "GREAT" },
        { minimum: 75, text: "NICE!", result: "NICE" },
        { minimum: 0, text: "WAVE CLEARED!", result: "WAVE_CLEARED" }
    ]

    constructor(game){
        this._game = game
        this._level = 1
        this._remainingCount = this.count
        this._untilNextSpawn = 0

        this._lastResult = null
        this._waveHp = 0
        this._waveStartStats = { obstaclesDestroyed: 0, distanceTraveled: 0, damageDealt: 0 }
    }

    get game(){ return this._game }
    get level(){ return this._level }
    get duration(){
        const growthCoef = ObstacleWaveSystem.MAX_WAVE_DURATION - ObstacleWaveSystem.MIN_WAVE_DURATION
        const growth = 1 - Math.exp(-(this.level - 1) / 10)
        return ObstacleWaveSystem.MIN_WAVE_DURATION + growthCoef*growth
    }
    get count(){ 
        return Math.min(
            ObstacleWaveSystem.MIN_COUNT_PER_WAVE + this._level**2, 
            ObstacleWaveSystem.MAX_COUNT_PER_WAVE
        ) 
    }
    get remainingCount(){ return this._remainingCount }
    get frequency(){ return this.count/this.duration }

    get lastResult(){ return this._lastResult }
    get waveGapProgress(){
        if (!this.lastResult || this.remainingCount !== this.count) return 1
        return 1 - this._untilNextSpawn/ObstacleWaveSystem.WAVE_GAP_DURATION
    }

    get playerStats(){
        const { obstaclesDestroyed, damageDealt, distanceTraveled } = this.game.player
        return { obstaclesDestroyed, damageDealt, distanceTraveled }
    }

    getWaveRating(stats){
        const weights = ObstacleWaveSystem.RATING_WEIGHTS
        const maxDistance = Player.STATS.speed*this.duration/1000

        const score = Math.round(
            weights.obstaclesDestroyed*clamp(0, stats.obstaclesDestroyed/this.count, 1) +
            weights.damageDealt*clamp(0, stats.damageDealt/Math.max(1, this._waveHp), 1) +
            weights.distanceTraveled*clamp(0, stats.distanceTraveled/maxDistance, 1)
        )
        return ObstacleWaveSystem.RATINGS.find(rating => score >= rating.minimum).text
    }

    levelUp(){
        const stats = this.playerStats
        for (const key of Object.keys(stats))
            stats[key] -= this._waveStartStats[key]

        const rating = this.getWaveRating(stats)

        this._level++
        this._remainingCount = this.count
        this._untilNextSpawn += ObstacleWaveSystem.WAVE_GAP_DURATION
        this._lastResult = { level: this.level, stats, rating }
        this.game.emit("wave-levelup", this.lastResult)
    }

    get probabilities(){
        if(this.level < 2) return {
            "rocky": 0.75,
            "metallic": 0.25,
            "crystal": 0,
            "volcanic": 0,
        }
        else if(this.level < 3) return {
            "rocky": 0.4,
            "metallic": 0.3,
            "crystal": 0.3,
            "volcanic": 0,
        }
        else if(this.level < 4) return {
            "rocky": 0.4,
            "metallic": 0.3,
            "crystal": 0.2,
            "volcanic": 0.1,
        }
        else if(this.level < 5) return {
            "rocky": 0.3,
            "metallic": 0.3,
            "crystal": 0.3,
            "volcanic": 0.1,
        }
        return {
            "rocky": 0.2,
            "metallic": 0.2,
            "crystal": 0.3,
            "volcanic": 0.3,
        }
    }

    // Fourni par ChatGPT
    spawnNextObstacle(){
        // Relever les statistiques à l'apparition du premier obstacle
        if (this.remainingCount === this.count){
            this._waveStartStats = this.playerStats
            this._waveHp = 0
        }

        
        this.spawnRandomObstacle()
        this._untilNextSpawn += 1/this.frequency
        this._remainingCount--
    }

    spawnRandomObstacle(){
        const r = Math.random()
        const p = this.probabilities
        let x = 0
        let type
        for(const e in p){
            x += p[e]
            if(r < x){
                type = e
                break
            }
        }

        const id = this._game.allocateId()
        const size = Meteorite.CLASSES[type].DEFAULT_SIZE*(0.5 + Math.random())
        const width = Meteorite.CLASSES[type].DEFAULT_WIDTH*size
        const height = Meteorite.CLASSES[type].DEFAULT_WIDTH*size

        const obstacle = Meteorite.create(type, {
            id,
            x: width/2 + Math.random()*(Game.REFERENCE_WIDTH - width),
            y: -height,
            level: this.level,
            size,
            vector: [0, 1]
        })

        this._waveHp += obstacle.hp
        this._game.addEntity(obstacle)
    }

    update(dt){
        if (dt <= 0) return
        this._untilNextSpawn -= dt

        while (this._untilNextSpawn <= 0){
            if (this._remainingCount === 0) this.levelUp()
            else this.spawnNextObstacle()
        }
    }
}