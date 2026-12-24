// scripts/engine/game.js

class Game {
    static FPS = 240;
    static REFERENCE_WIDTH = 800;
    static REFERENCE_HEIGHT = 600;

    static SHOCKWAVE_SPEED = 500;

    static TIME_SCALES = [0.01, 0.025, 0.05, 0.1, 0.15, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 5, 10];
    static ORIGINAL_TIME_SCALE_INDEX = 8;


    static resistanceMultiplier(resistance, pen = 0, flatPen = 0) {
        resistance = Math.max(0, resistance*(1 - pen) - flatPen);
        return 100/(100 + resistance);
    }

    static abilityHasteMultiplier(abilityHaste){
        return abilityHaste >= 0 ? 100/(100 + abilityHaste) : 1;
    }

    constructor() {
        this.idCounter = 0;

        this.canvas = null;
        this.ctx = null;
        this.backgroundImage = null;
        this.player = null;
        this.playerSprite = null;
        this.playerSpriteSrc = null;

        this.entities = [];
        this.explosions = [];
        this.sprites = new Map();

        this.isRunning = false;
        this.intervalId = null;
        this.keysPressed = {};
        this.keysDownOnce = {};
        this.realTime = now();
        this.time = 0;
        this.startTime = 0;
        this.dt = 0;
        this._elapsedTime = 0;
        this.obstacleWaveSystem = null;

        this.events = null;
        this.hud = null;

        this.combatTextSystem = null;

        this.showFps = false;
        this.fpsCounter = document.getElementById("fps-counter");
        this.fpsElement = document.getElementById("fps");
        this.timeScaleElement = document.getElementById("time-scale-counter");
        this.fpsFrames = 0;
        this.fpsSampleStart = null;
        this.fps = null;
        this.timeScaleIndex = Game.ORIGINAL_TIME_SCALE_INDEX;

        this.onKeyDown = event => {
            if (event.code === "Escape") {
                event.preventDefault();
                if (event.repeat) return;
                if (this.isRunning) this.pauseGame();
                else this.resumeGame();
                return;
            }
            if (!this.isRunning) return;
            if (event.code === "Space") event.preventDefault();
            this.keysPressed[event.code] = true;
            if (!event.repeat) this.keysDownOnce[event.code] = true;
            if (event.code === "F3") { event.preventDefault(); if (!event.repeat) this.toggleFps(); }
            if(event.code === "ArrowUp") {
                event.preventDefault();
                this.timeScaleIndex++;
            }
            if(event.code === "ArrowDown") {
                event.preventDefault();
                this.timeScaleIndex--;
            }
        };
        this.onKeyUp = event => {
            this.keysPressed[event.code] = false;
        };
        this.onBlur = () => this.clearInputs();
    }
    toggleFps() {
        this.showFps = !this.showFps;
        this.fpsFrames = 0;
        this.fpsSampleStart = null;
        this.fps = null;
        this.fpsCounter.hidden = !this.showFps;
        this.fpsElement.textContent = "FPS: --";
    }

    get timeScaleIndex(){ return this._timeScaleIndex; }
    set timeScaleIndex(index){
        this._timeScaleIndex = clamp(0, index, Game.TIME_SCALES.length - 1);
        this.timeScaleElement.textContent = `x${format(this.timeScale, 2)}`;
    }

    get timeScale(){
        return Game.TIME_SCALES[this.timeScaleIndex];
    }
    
    // ---------------------------------------------------------------------
    // Lifecycle
    // ---------------------------------------------------------------------
    start() {
        this.end();
        this.reset();
        this.initializeCanvas();
        this.createPlayer("default");
        this.bindInputs();

        this.startTime = this.time = now();
        this.isRunning = true;
        this.intervalId = setInterval(() => {
            if (!this.isRunning) return;
            this.update();
            this.render();
        }, 1000/Game.FPS);

        this.hud.show();
    }

    reset(){
        this.idCounter = 0;
        this.explosions = [];
        this.entities = [];
        this.sprites.clear();

        this.player = null;
        this.playerSprite = null;
        this.playerSpriteSrc = null;
        this.clearInputs();

        this.realTime = now();
        this.dt = 0;
        this._elapsedTime = 0;
        this.obstacleWaveSystem = new ObstacleWaveSystem(this);
        
        if(this.combatTextSystem) this.combatTextSystem.clear();
        this.combatTextSystem = new CombatTextSystem();
        this.events = new EventTarget();
        this.hud?.clear?.();
        this.hud = new HUD(this);
    }

    initializeCanvas() {
        this.canvas = document.getElementById("game-canvas");
        this.canvas.width = Game.REFERENCE_WIDTH;
        this.canvas.height = Game.REFERENCE_HEIGHT;
        this.ctx = this.canvas.getContext("2d");
        this.ctx.imageSmoothingEnabled = false;

        this.backgroundImage = new Image();
        this.backgroundImage.src = "./assets/images/backgrounds/game/background-1.jpg";
    }

    bindInputs() {
        document.addEventListener("keydown", this.onKeyDown);
        document.addEventListener("keyup", this.onKeyUp);
        window.addEventListener("blur", this.onBlur);
    }

    unbindInputs() {
        document.removeEventListener("keydown", this.onKeyDown);
        document.removeEventListener("keyup", this.onKeyUp);
        window.removeEventListener("blur", this.onBlur);
    }

    clearInputs() {
        this.keysPressed = {};
        this.keysDownOnce = {};
    }

    pauseGame() {
        this.isRunning = false;
        this.clearInputs();
        this.dt = 0;
    }

    resumeGame() {
        if (this.intervalId === null || this.isRunning) return;
        if (!this.player?.isAlive) return;

        this.realTime = now();
        this.dt = 0;
        this.isRunning = true;
    }

    end() {
        this.pauseGame();

        if (this.intervalId !== null) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }

        this.unbindInputs();
    }

    // ---------------------------------------------------------------------
    // Entity management
    // ---------------------------------------------------------------------

    allocateId() { return this.idCounter++; }

    addEntity(entity, sprite = null) {
        this.entities.push(entity);
        if (sprite) this.sprites.set(entity.id, sprite);

        return entity;
    }

    removeEntity(id) {
        this.entities = this.entities.filter(entity => {
            if (entity.id !== id) return true;
            entity.remove();
            return false;
        });
        this.sprites.delete(id);
    }

    destroy(target) {
        if (!this.entities.includes(target)) return;

        this.removeEntity(target.id);
        if (target instanceof Meteorite && !target.isAlive) 
            this.dropSystem?.onKill(target, this.player, () => this.allocateId());

        else if (target instanceof Obstacle) {
            if (target.mechanics.fragmentation)
                this.spawnMeteoriteDebris(target);
        }
        else if(target instanceof Rocket){
            this.explosions.push(new Explosion(target.x, target.y, target.explosionMechanics, target));
        }

    }

    get damageableEntities(){
        return this.entities.filter(entity => entity instanceof DamageableEntity);
    }

    // ---------------------------------------------------------------------
    // Spawning
    // ---------------------------------------------------------------------

    createPlayer() {
        const id = this.allocateId();

        this.player = new Player({
            id,
            x: 0.5*Game.REFERENCE_WIDTH,
            y: 0.75*Game.REFERENCE_HEIGHT,
            width: 40,
            height: 40,
            hotkeys: {
                moveUp: "KeyW",
                moveDown: "KeyS",
                moveLeft: "KeyA",
                moveRight: "KeyD",
                fireLaser: "Space",
                fireLeftRocket: "KeyQ",
                fireRightRocket: "KeyE",
                ultimateKey: "KeyR"
            }
        });

        this.playerSpriteSrc = `./assets/images/player/full-health.png`;
        this.playerSprite = new Sprite(id, this.playerSpriteSrc);

        return this.addEntity(this.player, this.playerSprite);
    }

    spawnBullet(config) {
        return this.addEntity(new Bullet({
            ...config,
            id: this.allocateId()
        }));
    }

    spawnRocket(config){
        const id = this.allocateId();
        return this.addEntity(
            new Rocket({ ...config, id }),
            new Sprite(id, "./assets/images/rockets/rocket.png")
        );
    }

    // ---------------------------------------------------------------------
    // Time and movement
    // ---------------------------------------------------------------------
    get elapsedTime(){ return this._elapsedTime; }

    updateTime() {
        const t = now();
        const realDt = t - this.realTime;
        this.realTime = t;
        this.dt = realDt*this.timeScale;
        this.time += this.dt;
        this._elapsedTime += this.dt;
    }

    updateEntities() {
        for (const entity of this.entities) {
            if (entity instanceof DamageableEntity && !entity.isAlive) continue;
            if (entity instanceof Rocket) entity.update(this.dt, this.entities);
            else entity.update(this.dt);
        }
    }

    updateObstacleMovement() {
        for (const obstacle of this.entities) {
            if(!(obstacle instanceof Obstacle)) continue;
            const [vx, vy] = obstacle.vector;
            const distance = (obstacle.effectiveStats.velocity ?? 0)*this.dt/1000;

            obstacle.x += vx*distance;
            obstacle.y += vy*distance;
        }
    }

    updatePlayerMovement() {
        const player = this.player;
        if (!player.isAlive) return;

        const keys = this.keysPressed;
        let vx = Number(!!keys[player.moveRightKey]) - Number(!!keys[player.moveLeftKey]);
        let vy = Number(!!keys[player.moveDownKey]) - Number(!!keys[player.moveUpKey]);

        if (!player.canMove) vx = vy = 0;

        const norm = Math.hypot(vx, vy);
        if (norm > 0) {
            vx /= norm;
            vy /= norm;
        }

        player.vector = [vx, vy];

        const distance = (player.effectiveStats.velocity ?? 0)*this.dt/1000;
        const hw = player.width/2;
        const hh = player.height/2;

        const { x, y } = player;
        player.x = clamp(hw, x + vx*distance, Game.REFERENCE_WIDTH - hw);
        player.y = clamp(hh, y + vy*distance, Game.REFERENCE_HEIGHT - hh);
        player.addDistanceTraveled(Math.hypot(player.x - x, player.y - y));
    }

    updatePlayerKeys(){
        const player = this.player;

        if(this.keysPressed[this.player.fireLaserKey]) 
            player.mainLaserSource.activate();
        else 
            player.mainLaserSource.disactivate();

        if(this.keysDownOnce[this.player.fireLeftRocketKey])
            player.leftRocketSource.fire(config => this.spawnRocket(config));
        
        if(this.keysDownOnce[this.player.fireRightRocketKey])
            player.rightRocketSource.fire(config => this.spawnRocket(config));
    
        if(this.keysDownOnce[this.player.ultimateKey])
            this.player.useUltimate();
    }

    // ---------------------------------------------------------------------
    // Combat
    // ---------------------------------------------------------------------
    grantXP(player, amount) {
        if (amount <= 0 || player.isMaxLevel) return;

        const levelsGained = player.gainXP(amount);

        this.combatTextSystem.recordXP(player, amount);

        if (levelsGained > 0){
            this.combatTextSystem.recordLevelUp(
                player,
                player.level
            );

            this.emit("levelup", {
                player,
                level: player.level,
                levelsGained
            });
        }
    }

    spawnMeteoriteDebris(parent) {
        const config = parent.mechanics.fragmentation;

        if (!config) return [];

        const {
            minSize,
            areaRetention,
            maxCount,
            velocityMultiplier,
            velocityRandomness
        } = config;

        const parentSize = parent.size;

        const count = Math.min(
            maxCount,
            Math.floor(
                areaRetention*(parentSize/minSize)**2
            )
        );

        if (count < 2) return [];

        const size = parentSize*Math.sqrt(areaRetention/count);
        const baseAngle = Math.random()*2*Math.PI;
        const angularSpacing = 2*Math.PI/count;

        const debris = [];

        for (let i = 0; i < count; i++) {
            const angle = baseAngle + angularSpacing*(
                i + 0.8*(Math.random() - 0.5)
            );

            const vector = [
                Math.cos(angle),
                Math.sin(angle)
            ];

            const velocity = parent.effectiveStats.velocity
                * velocityMultiplier
                * (1 + velocityRandomness*(2*Math.random() - 1));

            const id = this.allocateId();

            const obstacle = new RockyMeteorite({
                id,
                x: parent.x,
                y: parent.y,
                size,
                level: parent.level,
                isDebris: true,
                vector
            });

            obstacle.baseStats = { ...obstacle.baseStats, velocity };

            this.addEntity(
                obstacle,
                new Sprite(
                    id,
                    "./assets/images/obstacles/rocky-meteorite.png"
                ),
            );

            debris.push(obstacle);
        }

        return debris;
    }

    dealDamage(source, target, amount, type, { critical = false } = {}) {
        if (!(target instanceof DamageableEntity)) return 0;
        if(target.isRemoved) return 0;
        if (!target.isAlive || !target.canTakeDamage(type)) return 0;
        if (amount <= 0) return 0;

        let damage = amount;

        // Apply resistances and penetrations.
        switch (type){
            case "physical":
                damage *= Game.resistanceMultiplier(
                    target.effectiveStats.armor ?? 0,
                    source.effectiveStats.armorPenetration ?? 0,
                    source.effectiveStats.lethality ?? 0
                );
                break;
            case "magic":
                damage *= Game.resistanceMultiplier(
                    target.effectiveStats.magicResist ?? 0,
                    source.effectiveStats.magicPenetration ?? 0,
                    source.effectiveStats.flatMagicPenetration ?? 0
                );
                break;
            case "true": break;
            default: break;
        }

        // Apply damage reduction.
        damage *= 1 - (target.effectiveStats.damageReduction ?? 0);

        // Apply damage and retrieve actual dealt damage.
        const actualDamageDealt = target.receiveDamage(damage);

        if(target === this.player)
            this.emit("damage-received", { damageReceived: this.player.damageReceived });
        
        // Credit the owner of the attack, excluding overkill and collision damage.
        if (target instanceof Obstacle && (
                source === this.player 
                || source.ownerId === this.player.id 
                || source.parent === this.player
            )
        ) {
            this.player.addDamageDealt(actualDamageDealt);
            this.emit("damage-dealt", { damageDealt: this.player.damageDealt });

            if (!target.isAlive) {
                this.player.addObstaclesDestroyed(1);
                this.emit("obstacle-destroyed", { obstaclesDestroyed: this.player.obstaclesDestroyed });
            }
        }

        // Record the damage in the combat text system.
        this.combatTextSystem.recordDamage(
            target,
            damage,
            type,
            critical
        );

        if (!target.isAlive){
            if (target instanceof Obstacle && !this.player.isMaxLevel) {
                const xpGained = target.effectiveStats.xpReward ?? 0;
                this.grantXP(this.player, xpGained);
                this.emit("xp-gained", { xpGained });
            }

            if(target === this.player)
                this.emit("player-died", { player: this.player });
            
            this.destroy(target);
        }

        return damage;
    }

    updateExplosions(){
        for(const explosion of this.explosions){
            const source = explosion.source;

            explosion.update(this.dt);

            for(const shockwave of explosion.shockwaves){
                for(const entity of this.entities){
                    if(!shockwave.tryHit(entity)) continue;

                    const r = distancePointCircle(
                        shockwave.x,
                        shockwave.y,
                        entity.x,
                        entity.y,
                        entity.radius
                    );

                    this.dealDamage(
                        source,
                        entity,
                        shockwave.power*(1 - (r/(2*shockwave.maxRadius))**2),
                        "magic",
                        { critical: source.isCritical }
                    );
                }
            }
        }
    }

    updatePassiveAttacks() {
        for (const entity of this.entities) {
            if (!(entity instanceof ArmedEntity)) continue;
            if (!entity.isAlive) continue;

            for(const source of entity.damageSources){
                if (!(source instanceof BulletSource)) continue;
                source.fire(this.dt, config => this.spawnBullet(config));
            }
        }
    }

    updateLaserAttacks(){
        for (const entity of this.entities) {
            if (!(entity instanceof ArmedEntity)) continue;
            if (!entity.isAlive) continue;

            for(const source of entity.damageSources){
                if (!(source instanceof LaserSource)) continue;
                source.fire(this.dt, this.entities, this.dealDamage.bind(this));
            }
        }
    }

    updateAttacks() {
        this.updatePassiveAttacks();
        this.updateLaserAttacks();
    }

    handlePlayerObstaclesCollision() {
        if (!this.player.isAlive) return;

        for (const obstacle of this.entities) {
            if(!(obstacle instanceof Obstacle)) continue;
            if (!Entity.detectCollision(this.player, obstacle)) continue;

            // Apply physical damage.
            this.dealDamage(obstacle, this.player, obstacle.effectiveStats.damage, "physical");

            // Then apply magical damage.
            this.dealDamage(obstacle, this.player, obstacle.effectiveStats.power, "magic");

            // Then destroy the obstacle.
            this.destroy(obstacle);

            // Then apply on-impact mechanics if the player still alive.
            if (this.player.isAlive) {
                const mechanics = obstacle.mechanics;

                // Apply stun effect on collision with crystal meteorites.
                if(obstacle instanceof CrystalMeteorite)
                    this.player.addEffect(
                        Effect.stunned(mechanics.impact.stunDuration*obstacle.size)
                    );
                
                // Apply burn effect on collision with volcanic meteorites.
                else if(obstacle instanceof VolcanicMeteorite)
                    this.player.addEffect(
                        Effect.burning(
                            obstacle, obstacle.effectiveStats.power*mechanics.impact.burnPowerRatio,
                            mechanics.impact.burnDuration
                        )
                    );
            }
            else break;
        }
    }

    handleBulletCollisions(){
        for (const bullet of this.entities) {
            if(!(bullet instanceof Bullet)) continue;

            for (const target of this.entities) {
                if(!bullet.canHit(target)) continue;

                // A previous bullet may already have destroyed this target.
                if (!Entity.detectCollision(bullet, target)) continue;

                // Bullets deal only physical damage.
                this.dealDamage(
                    bullet, target, 
                    bullet.effectiveStats.damage ?? 0,
                    "physical", 
                    { critical: bullet.isCritical }
                );

                // Remove the bullet after impact.
                this.removeEntity(bullet.id);
                break;
            }
        }
    }

    handleRocketCollisions(){
        for(const rocket of this.entities){
            if(!(rocket instanceof Rocket)) continue;
            for(const target of this.entities){
                if(!rocket.canHit(target) || !Entity.detectCollision(rocket, target)) continue;
                this.destroy(rocket);
                break;
            }
        }
    }

    handleCollisions() {
        this.handlePlayerObstaclesCollision();
        this.handleRocketCollisions();
        this.handleBulletCollisions();
    }

    // ---------------------------------------------------------------------
    // Cleanup
    // ---------------------------------------------------------------------
    cleanupDeadEntities() {
        for (const entity of this.entities) {
            if (entity instanceof DamageableEntity && !entity.isAlive)
                this.destroy(entity);
        }
    }

    cleanupObstacles() {
        for (const obstacle of this.entities) {
            if(!(obstacle instanceof Obstacle)) continue;
            const x = obstacle.x;
            const y = obstacle.y;

            const hw = obstacle.width/2;
            const hh = obstacle.height/2;

            const [vx, vy] = obstacle.vector;

            const outside =
                (x + hw < 0 && vx <= 0) ||
                (x - hw > Game.REFERENCE_WIDTH && vx >= 0) ||
                (y + hh < 0 && vy <= 0) ||
                (y - hh > Game.REFERENCE_HEIGHT && vy >= 0);

            if (outside) this.removeEntity(obstacle.id);
        }
    }

    cleanupProjectiles() {
        for (const entity of this.entities) {
            if (!(entity instanceof Projectile)) continue;
            if (entity.isExpired) this.destroy(entity);
        }
    }

    cleanupExplosions(){
        this.explosions = this.explosions.filter(explosion => !explosion.isExpired);
    }

    // ---------------------------------------------------------------------
    // Simulation
    // ---------------------------------------------------------------------
    update() {
        if (!this.isRunning) return;

        this.updateTime();
        this.obstacleWaveSystem.update(this.dt);
        this.updateEntities();
        this.cleanupDeadEntities();

        this.updateObstacleMovement();
        this.cleanupObstacles();
        this.updatePlayerMovement();

        this.updatePlayerKeys();
        this.updateAttacks();
        this.handleCollisions();
        this.updateExplosions();
    
        this.cleanupProjectiles();
        this.cleanupDeadEntities();
        this.cleanupExplosions();

        this.combatTextSystem.update(this.dt);

        if (!this.player.isAlive) this.end();
        this.keysDownOnce = {};
    }

    // ---------------------------------------------------------------------
    // Sprite state
    // ---------------------------------------------------------------------
    updatePlayerSprite() {
        const hpPercentage = this.player.hpPercentage;

        let state;
        if (hpPercentage > 0.9) state = "full-health";
        else if (hpPercentage > 0.75) state = "slightly-damaged";
        else if (hpPercentage > 0.25) state = "damaged";
        else state = "highly-damaged";

        const src = `./assets/images/player/${state}.png`;
        if (src === this.playerSpriteSrc) return;

        this.playerSprite.image.src = src;
        this.playerSpriteSrc = src;
    }

    // ---------------------------------------------------------------------
    // Rendering
    // ---------------------------------------------------------------------
    renderBackground() {
        const { ctx, canvas, backgroundImage } = this;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (backgroundImage.complete && backgroundImage.naturalWidth > 0) {
            ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);
        }
    }

    renderObstacleFire() {
        for (const obstacle of this.entities) {
            if(!(obstacle instanceof Obstacle)) continue;
            const { fire } = obstacle.visuals;
            if (!fire) continue;

            drawPixelFire(this.ctx, obstacle, fire, this.elapsedTime);
        }
    }

    renderSprites() {
        for (const entity of this.entities) {
            const sprite = this.sprites.get(entity.id);
            if (!sprite) continue;

            const rect = entity.boundingRect;
            let image = sprite.image;

            if (entity.hasEffectTag(Effect.TAGS.SLOWED)) 
                image = getSlowedFrame(image, this.time);
            

            this.ctx.save();

            this.ctx.globalAlpha = EffectVisuals.getSpriteOpacity(entity);

            drawRotatedImage(
                this.ctx,
                image,
                rect.x,
                rect.y,
                rect.width,
                rect.height,
                entity.angle
            );

            this.ctx.restore();
        }
    }

    renderBullets() {
        for (const entity of this.entities) {
            if (!(entity instanceof Bullet)) continue;
            drawPixelBullet(this.ctx, entity);
        }
    }

    renderLasers(){
        for (const entity of this.entities) {
            if (!(entity instanceof ArmedEntity)) continue;
            for(const laserSource of entity.damageSources){
                if(!(laserSource instanceof LaserSource)) continue;
                laserSource.render(this.ctx);
            }
        }
    }

    renderHPBars() {
        for (const damageableEntity of this.entities){
            if(!(damageableEntity instanceof DamageableEntity)) continue;
            if(damageableEntity === this.player) continue;
            drawHPBar(this.ctx, damageableEntity);
        }
    }

    renderEffects(){
        for (const entity of this.entities) {
            if (entity.isBurning)
                drawBurningEffect(this.ctx, entity, this.time);

            if (entity.isStunned)
                drawStunEffect(this.ctx, entity, this.time);

            if (entity.isSlowed)
                drawSlowedEffect(this.ctx, entity, this.time);
        }
    }

    render(){
        this.updatePlayerSprite();
        this.renderBackground();
        this.renderObstacleFire();
        this.renderSprites();
        this.renderEffects();
        this.renderLasers();
        this.renderBullets();
        for(const explosion of this.explosions) explosion.render(this.ctx);
        this.renderHPBars();
        this.combatTextSystem.render(this.ctx);
        this.combatTextSystem.renderStates(this.ctx, this.entities);
        WaveAnnouncement.render(this.ctx, this.obstacleWaveSystem);

        this.renderFps();
        this.hud.update(!this.isRunning);
    }
    renderFps() {
        if (!this.showFps) return;
        const timestamp = performance.now();
        if (this.fpsSampleStart === null) this.fpsSampleStart = timestamp;
        else this.fpsFrames++;
        const elapsed = timestamp - this.fpsSampleStart;
        if (elapsed >= 1000) {
            this.fps = Math.round(this.fpsFrames * 1000 / elapsed);
            this.fpsElement.textContent = "FPS: " + this.fps;
            this.fpsFrames = 0;
            this.fpsSampleStart = timestamp;
        }
    }    
    emit(type, detail = {}) {
        this.events.dispatchEvent(new CustomEvent(type, { detail }));
    }
}
