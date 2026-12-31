// scripts/engine/Game.js

// Entièrement écrit à la main par Baha Zlitni, Senard Noé et Selim Boudehane
class Game {
    static FPS = 1000
    static REFERENCE_WIDTH = 800
    static REFERENCE_HEIGHT = 600
    static INFNITE_LENGTH = Math.hypot(Game.REFERENCE_WIDTH, Game.REFERENCE_HEIGHT)

    static TIME_SCALES = [0.01, 0.025, 0.05, 0.1, 0.15, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 5, 10]
    static ORIGINAL_TIME_SCALE_INDEX = 8


    // Écrit à la main par Baha Zlitni
    static resistanceMultiplier(r, p = 0, fp = 0){
        return 100/(100 + Math.max(0, r*(1 - p) - fp))
    }

    // Écrit à la main par Baha Zlitni
    static abilityHasteMultiplier(abilityHaste){
        return 100/(100 + Math.max(0, abilityHaste))
    }

    // Écrit à la main par Baha Zlitni, Senard Noé et Selim Boudehane
    constructor(settings){
        this.settings = settings

        this.idCounter = 0

        this.backgroundImage = null
        this.player = null
        this.playerEventController = null

        this.canvas = null
        this.ctx = null

        this.entities = []
        this.explosions = []
        this.particleSystem = new ParticleSystem()
        this.audio = null

        this.isRunning = false
        this.intervalId = null
        this.keysPressed = {}
        this.keysDownOnce = {}
        this.realTime = now()
        this.time = 0
        this.startTime = 0
        this.dt = 0
        this._elapsedTime = 0
        this.obstacleWaveSystem = null
        this.dropSystem = null

        this.events = new EventTarget()
        this.hud = null
        this.gameDialog = null

        this.combatTextSystem = null

        this.showDebug = false
        this.fpsFrames = 0
        this.fpsSampleStart = null
        this.fps = null
        this.timeScaleIndex = Game.ORIGINAL_TIME_SCALE_INDEX

        this.onKeyDown = event => {
            if (event.code === "Escape"){
                event.preventDefault()
                if (event.repeat) return
                if (this.isRunning) this.pauseGame()
                else this.resumeGame()
                return
            }
            if (!this.isRunning) return
            if (event.code === "Space") event.preventDefault()
            this.keysPressed[event.code] = true
            if (!event.repeat) this.keysDownOnce[event.code] = true
            if (event.code === "F2"){ 
                event.preventDefault() 
                if (!event.repeat) this.toggleDebug() 
            }
            if(event.code === "ArrowUp"){
                event.preventDefault()
                this.timeScaleIndex++
            }
            if(event.code === "ArrowDown"){
                event.preventDefault()
                this.timeScaleIndex--
            }
        }
        this.onKeyUp = event => {
            this.keysPressed[event.code] = false
        }
        this.onBlur = () => this.clearInputs()
    }

    // Écrit à la main par Selim Boudehane
    toggleDebug(){
        this.showDebug = !this.showDebug
        this.fpsFrames = 0
        this.fpsSampleStart = null
        this.fps = null
        this.emit("debug-mode-toggled", {
            timeScale: this.timeScale,
            showDebug: this.showDebug
        })
    }

    // Écrit à la main par Baha Zlitni
    get timeScaleIndex(){ return this._timeScaleIndex }
    set timeScaleIndex(index){
        this._timeScaleIndex = clamp(0, index, Game.TIME_SCALES.length - 1)
        this.emit("time-scale-updated", { timeScale: this.timeScale })
    }

    get timeScale(){
        return Game.TIME_SCALES[this.timeScaleIndex]
    }

    // ---------------------------------------------------------------------
    // Cycle de vie
    // ---------------------------------------------------------------------
    // Écrit à la main par Baha Zlitni, Selim Boudehane et Senard Noé
    start(){
        this.clear()
        this.reset()
        this.initializeCanvas()
        this.createPlayer()
        this.bindPlayerEvents()
        this.bindInputs()

        this.startTime = this.time = now()
        this.isRunning = true

        this.emit("game-started")
        this.intervalId = setInterval(() => {
            if (!this.isRunning) return
            this.update()
            this.render()
        }, 1000/Game.FPS)

        this.hud.show()
    }

    // Écrit à la main par Baha Zlitni
    reset(){
        this.idCounter = 0
        this.explosions = []
        this.entities = []
        this.particleSystem.clear()

        this.player = null
        this.clearInputs()

        this.realTime = now()
        this.dt = 0
        this._elapsedTime = 0
        this.obstacleWaveSystem = new ObstacleWaveSystem(this)
        this.dropSystem = new DropSystem(this)
        
        if(this.combatTextSystem) this.combatTextSystem.clear()
        this.combatTextSystem = new CombatTextSystem()
        this.events = new EventTarget()
        this.hud?.clear?.()
        this.hud = new HUD(this)
        this.gameDialog = new GameDialog(this)
        this.audio = new GameAudio(this)
    }

    // Écrit à la main par Selim Boudehane, relu par Baha Zlitni
    initializeCanvas(){
        this.canvas = document.getElementById("game-canvas")
        this.canvas.width = Game.REFERENCE_WIDTH
        this.canvas.height = Game.REFERENCE_HEIGHT
        this.ctx = this.canvas.getContext("2d")
        this.ctx.imageSmoothingEnabled = false

        this.backgroundImage = new Image()
        this.backgroundImage.src = "./assets/images/backgrounds/game/background-1.jpg"
    }

    // Écrit à la main par Baha Zlitni
    bindInputs(){
        document.addEventListener("keydown", this.onKeyDown)
        document.addEventListener("keyup", this.onKeyUp)
        window.addEventListener("blur", this.onBlur)
    }

    // Écrit à la main par Selim Boudehane
    unbindInputs(){
        document.removeEventListener("keydown", this.onKeyDown)
        document.removeEventListener("keyup", this.onKeyUp)
        window.removeEventListener("blur", this.onBlur)
    }

    // Écrit à la main par Baha Zlitni
    clearInputs(){
        this.keysPressed = {}
        this.keysDownOnce = {}
    }

    // Écrit à la main par Baha Zlitni
    pauseGame(showDialog = true){
        this.isRunning = false
        this.clearInputs()
        this.dt = 0
        if (showDialog && this.player?.isActive)
            this.emit("game-paused", { score: this.finalScore, wave: this.obstacleWaveSystem.level })
    }

    // Écrit à la main par Baha Zlitni
    resumeGame(){
        if (this.intervalId === null || this.isRunning) return
        if (!this.player?.isActive) return

        this.gameDialog.close()
        this.realTime = now()
        this.dt = 0
        this.isRunning = true
        this.emit("game-resumed")
    }

    // Écrit à la main par Baha Zlitni
    end(){
        this.playerEventController?.abort()
        if(this.intervalId === null) return

        this.pauseGame(false)

        if (this.intervalId !== null){
            clearInterval(this.intervalId)
            this.intervalId = null
        }

        this.unbindInputs()
        this.emit("game-ended")
    }

    // Écrit à la main par Selim Boudehane
    clear(){
        this.end()
        this.audio?.clearSounds()
        this.gameDialog?.close()
    }

    // Écrit à la main par Baha Zlitni, Senard Noé et Selim Boudehane
    get finalScore(){
        const player = this.player

        const waves = this.obstacleWaveSystem.level - 1
        const levels = player.level - 1
        const seconds = this.elapsedTime/1000

        const score =
            100*player.obstaclesDestroyed +
            125*waves*(waves + 3) +
            0.4*player.damageDealt +
            150*levels +
            0.01*player.distanceTraveled +
            0.5*seconds -
            0.2*player.damageReceived

        return Math.max(0, Math.round(score))
    }


    // ---------------------------------------------------------------------
    // Gestion des entités
    // ---------------------------------------------------------------------

    // Écrit à la main par Baha Zlitni
    allocateId(){ return this.idCounter++ }

    // Écrit à la main par Selim Boudehane
    addEntity(entity){
        this.entities.push(entity)

        for(const emitter of entity.emitters)
            this.particleSystem.addEmitter(emitter)

        return entity
    }

    // Écrit à la main par Selim Boudehane
    removeEntity(id){
        this.entities = this.entities.filter(entity => {
            if (entity.id !== id) return true
            this.particleSystem.removeEmitters(entity.id)
            entity.remove()
            return false
        })
    }

    // Écrit à la main par Baha Zlitni
    destroy(entity){
        if (!this.entities.includes(entity)) return

        const config = entity.onDestructionConfig

        this.emit("entity-destroyed", { entity })

        if(config){
            if (config.fragmentation)
                this.applyFragmentation(entity, config.fragmentation)

            if(config.explosion)
                this.explosions.push(new Explosion({ 
                    x: entity.x, 
                    y: entity.y, 
                    explosion: config.explosion,
                    source: entity,
                    exploder: this.exploder.bind(this)
                }))
        }

        this.removeEntity(entity.id)
    }

    // Écrit à la main par Selim Boudehane
    createPlayer(){
        const id = this.allocateId()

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
            },
            skin: this.settings.player.skin
        })

        return this.addEntity(this.player)
    }

    // Écrit à la main par Baha Zlitni
    spawnBullet(config){
        const bullet = new Bullet({
            ...config,
            id: this.allocateId()
        })

        this.emit("bullet-shot", { bullet })

        return this.addEntity(bullet)
    }

    // Écrit à la main par Baha Zlitni
    spawnRocket(config){
        const rocket = new Rocket({
            ...config,
            id: this.allocateId()
        })

        this.emit("rocket-shot", { rocket })

        return this.addEntity(rocket)
    }

    // Écrit à la main par Baha Zlitni
    exploder(config){
        this.particleSystem.explode(config)
    }

    // ---------------------------------------------------------------------
    // Temps et déplacements
    // ---------------------------------------------------------------------
    // Écrit à la main par Baha Zlitni
    get elapsedTime(){ return this._elapsedTime }

    // Écrit à la main par Baha Zlitni
    updateTime(){
        const t = now()
        const realDt = t - this.realTime
        this.realTime = t
        this.dt = realDt*this.timeScale
        this.time += this.dt
        this._elapsedTime += this.dt
    }

    // Écrit à la main par Baha Zlitni
    updateDamageOverTime(entity){
        for (const effect of entity.effects){
            if (!effect.damageOverTime) continue
            if (effect.hasTag(Effect.TAGS.BURNING) && entity.isImmuneToBurnDamage) continue
            const { source, damage: dps, type, interval } = effect.damageOverTime
            const ticks = interval ? effect.consumeDamageTicks(this.dt) : 1
            const seconds = (interval ?? Math.min(this.dt, effect.ttl))/1000
            for (let i = 0; i < ticks; i++){
                this.dealDamage(source, entity, dps * seconds, type)
                if (!entity.isActive) return
            }
        }
    }

    // Écrit à la main par Baha Zlitni
    updateEntities(){
        for (const entity of this.entities){
            if (!entity.isActive) continue
            if (entity instanceof DamageableEntity) this.updateDamageOverTime(entity)
            entity.update(this.dt, this.entities)
        }
    }

    // Écrit à la main par Baha Zlitni
    updateObstacleMovement(){
        const seconds = this.dt/1000
        for (const obstacle of this.entities){
            if(!(obstacle instanceof Obstacle) || !obstacle.canMove) continue
            const [vx, vy] = obstacle.velocity

            obstacle.x += vx*seconds
            obstacle.y += vy*seconds
        }
    }

    // Écrit à la main par Senard Noé, relu par Baha Zlitni et Selim Boudehane
    updatePlayerMovement(){
        const player = this.player
        if (!player.isActive) return
        
        const keys = this.keysPressed

        let dx = 0
        let dy = 0
        if (keys[player.moveRightKey]) dx += 1
        if (keys[player.moveLeftKey]) dx -= 1
        if (keys[player.moveDownKey]) dy += 1
        if (keys[player.moveUpKey]) dy -= 1
        
        // Empêcher le joueur de se déplacer si son état ne le permet pas.
        if (player.canMove) player.vector = [dx, dy]
        else player.vector = [0, 0]
        
        // Récupérer la vitesse du joueur.
        const velocityX = player.velocity[0]
        const velocityY = player.velocity[1]

        // Convertir les millisecondes en secondes.
        const seconds = this.dt/1000

        // Utiliser les demi-dimensions du joueur pour le maintenir à l'écran.
        const halfWidth = player.width/2
        const halfHeight = player.height/2

        // Mémoriser la position du joueur avant le déplacement.
        const oldX = player.x
        const oldY = player.y

        // Calculer la nouvelle position.
        let newX = oldX + velocityX*seconds
        let newY = oldY + velocityY*seconds

        // Maintenir le joueur dans les limites de la zone de jeu.
        newX = clamp(halfWidth, newX, Game.REFERENCE_WIDTH - halfWidth)
        newY = clamp(halfHeight, newY, Game.REFERENCE_HEIGHT - halfHeight)

        player.x = newX
        player.y = newY

        // Calculer la distance parcourue par le joueur.
        const distanceTraveled = Math.hypot(player.x - oldX, player.y - oldY);
        player.addDistanceTraveled(distanceTraveled)
    }

    // Écrit à la main par Baha Zlitni
    updatePlayerKeys(){
        const player = this.player
        if (!player.isActive) return

        const laser = player.mainLaserSource
        const wasActivated = laser.isActivated

        if (this.keysPressed[player.fireLaserKey]) laser.activate()
        else laser.disactivate()

        if (!wasActivated && laser.isActivated)
            this.emit("laser-started", { laserSource: laser })

        if(this.keysDownOnce[this.player.fireLeftRocketKey])
            player.leftRocketSource.fire(config => this.spawnRocket(config))
        
        if(this.keysDownOnce[this.player.fireRightRocketKey])
            player.rightRocketSource.fire(config => this.spawnRocket(config))
    
        if(this.keysDownOnce[player.ultimateKey]) player.useUltimate()
    }

    // ---------------------------------------------------------------------
    // Combat
    // ---------------------------------------------------------------------

    // Écrit à la main par Baha Zlitni
    bindPlayerEvents(){
        // Pourquoi AbortContoller? C'est pour enlever les listeneurs d'avant.
        this.playerEventController?.abort()
        this.playerEventController = new AbortController()
        const { signal } = this.playerEventController
        const player = this.player
        const events = player.events

        events.addEventListener("main-laser-exhausted", () => {
            this.emit("player-laser-exhausted", { player })
        }, { signal })

        events.addEventListener("effect-applied", e => {
            this.emit("player-effect-applied", { player, effect: e.detail.effect })
        }, { signal })

        events.addEventListener("state-entered", e => {
            const { tag } = e.detail
            this.emit("player-entered-state", { player, tag })
        }, { signal })

        events.addEventListener("cleansed", () => {
            this.emit("cleanse-used", { player })
        }, { signal })

        events.addEventListener("ultimate-used", () => {
            this.emit("ultimate-used", { player })
        }, { signal })
    }


    // Écrit à la main par Baha Zlitni
    grantXP(player, amount){
        if (!player.isActive || amount <= 0 || player.isMaxLevel) return

        const levelsGained = player.gainXP(amount)

        this.combatTextSystem.recordXP(player, amount)

        if (levelsGained > 0){
            this.combatTextSystem.recordLevelUp(
                player,
                player.level
            )

            this.emit("levelup", {
                player,
                level: player.level,
                levelsGained
            })
        }
    }

    // Écrit à la main par Baha Zlitni
    applyFragmentation(parent, fragmentation){
        if (!fragmentation) return []

        const {
            maxCount,
            minSize,
            areaRetention,
            Constructor
        } = fragmentation


        const count = Math.min(maxCount, Math.floor(areaRetention*(parent.size/minSize)**2))

        if (count < 2) return []

        const size = parent.size*Math.sqrt(areaRetention/count)

        const baseAngle = Math.random()*2*Math.PI
        const angularSpacing = 2*Math.PI/count

        const debris = []

        for (let i = 0; i < count; i++){
            const angle = baseAngle + angularSpacing*(
                i + 0.8*(Math.random() - 0.5)
            )

            const vector = [
                Math.cos(angle),
                Math.sin(angle)
            ]

            const speed = parent.effectiveStats.speed*(0.5 + Math.random())

            const id = this.allocateId()

            const fragment = Constructor(id, speed, size, vector)

            this.addEntity(fragment)

            debris.push(fragment)
        }

        return debris
    }

    // Écrit à la main par Baha Zlitni, Selim Boudehane et Senard Noé
    dealDamage(source, target, amount, type, { critical = false } = {}){
        if (!(target instanceof DamageableEntity)) return 0
        if (!target.canTakeDamage(type)) return 0
        if (amount <= 0) return 0

        let damage = amount

        // Appliquer les résistances et les valeurs de pénétration.
        switch (type){
            case "physical":
                damage *= Game.resistanceMultiplier(
                    target.effectiveStats.armor ?? 0,
                    source.effectiveStats.armorPenetration ?? 0,
                    source.effectiveStats.lethality ?? 0
                )
                break
            case "magic":
                damage *= Game.resistanceMultiplier(
                    target.effectiveStats.magicResist ?? 0,
                    source.effectiveStats.magicPenetration ?? 0,
                    source.effectiveStats.flatMagicPenetration ?? 0
                )
                break
            case "true": break
            default: break
        }

        // Prendre en compte la réflectivité de la cible.
        if(source instanceof LaserSource)
            damage *= 1 - (target.effectiveStats.reflectivity ?? 0)

        // Appliquer la réduction des dégâts.
        damage *= 1 - (target.effectiveStats.damageReduction ?? 0)

        // Infliger les dégâts et récupérer le montant réellement infligé.
        const actualDamageDealt = target.receiveDamage(damage)

        if(target === this.player)
            this.emit("damage-received", { damageReceived: this.player.damageReceived })
        
        // Attribuer les dégâts à l'auteur de l'attaque en excluant les dégâts excédentaires et ceux des collisions.
        if (target instanceof Obstacle && (
                source === this.player 
                || source?.ownerId === this.player.id
                || source?.parent === this.player
            )
        ){
            this.player.addDamageDealt(actualDamageDealt)
            this.emit("damage-dealt", { damageDealt: this.player.damageDealt })

            if (!target.isAlive){
                this.player.addObstaclesDestroyed(1)
                this.emit("obstacle-destroyed", { obstaclesDestroyed: this.player.obstaclesDestroyed })
            }
        }

        // Enregistrer les dégâts dans le système d'affichage des textes de combat.
        this.combatTextSystem.recordDamage(
            target,
            damage,
            type,
            critical
        )

        if (!target.isAlive){
            if (target instanceof Obstacle && this.player.isActive && !this.player.isMaxLevel){
                const xpGained = target.effectiveStats.xpReward ?? 0
                this.grantXP(this.player, xpGained)
                this.emit("xp-gained", { xpGained })
            }

            if(target === this.player)
                this.emit("player-died", { player: this.player })
            

            this.dropSystem.drop(target, source.luck)
            this.destroy(target)
        }

        return damage
    }

    // Écrit à la main par Baha Zlitni
    updateExplosions(){
        for(const explosion of this.explosions){
            const source = explosion.source

            explosion.update(this.dt)

            for(const shockwave of explosion.shockwaves){
                for(const entity of this.entities){
                    if(source instanceof Rocket && !source.isValidTarget(entity)) continue
                    if(!shockwave.tryHit(entity)) continue

                    const r = distancePointCircle(
                        shockwave.x,
                        shockwave.y,
                        entity.x,
                        entity.y,
                        entity.radius
                    )

                    this.dealDamage(
                        source,
                        entity,
                        shockwave.power*(1 - (r/(2*shockwave.maxRadius))**2),
                        "magic",
                        { critical: source.isCritical }
                    )
                }
            }
        }
    }

    // Écrit à la main par Baha Zlitni
    updatePassiveAttacks(){
        for (const entity of this.entities){
            if (!(entity instanceof ArmedEntity)) continue
            if (!entity.isActive) continue

            for(const source of entity.damageSources){
                if (!(source instanceof BulletSource)) continue
                source.fire(this.dt, config => this.spawnBullet(config))
            }
        }
    }

    // Écrit à la main par Baha Zlitni
    updateLaserAttacks(){
        for (const entity of this.entities){
            if (!(entity instanceof ArmedEntity)) continue
            if (!entity.isActive) continue

            for(const source of entity.damageSources){
                if (!(source instanceof LaserSource)) continue
                source.fire(this.dt, this.entities, this.dealDamage.bind(this))
            }
        }
    }

    // Écrit à la main par Baha Zlitni
    updateAttacks(){
        this.updatePassiveAttacks()
        this.updateLaserAttacks()
    }

    // Écrit à la main par Baha Zlitni
    handlePlayerObstaclesCollision(){
        if (!this.player.isActive) return

        for (const obstacle of this.entities){
            if(!(obstacle instanceof Obstacle)) continue
            if (!Entity.detectCollision(this.player, obstacle)) continue


            // Appliquer les dégâts physiques.
            this.dealDamage(obstacle, this.player, obstacle.effectiveStats.damage, "physical")

            // Appliquer ensuite les dégâts magiques.
            this.dealDamage(obstacle, this.player, obstacle.effectiveStats.power, "magic")

            // Détruire ensuite l'obstacle.
            this.removeEntity(obstacle.id)

            // Emit event
            this.emit("player-collision", { player: this.player, entity: obstacle } )

            // Si le joueur est toujours en vie, appliquer les effets de la collision.
            if (this.player.isActive){
                const config = obstacle.onImpactConfig
                if(config){
                    if(config.effects){
                        for(const effect of config.effects)
                            this.player.addEffect(new Effect(effect))
                    }

                    if(config.explosion){
                        this.explosions.push(new Explosion({
                            x: obstacle.x, 
                            y: obstacle.y, 
                            explosion: config.explosion, 
                            source: obstacle,
                            exploder: this.exploder.bind(this)
                        }))
                    }

                    if(config.fragmentation)
                        this.applyFragmentation(obstacle, config.fragmentation)
                }
            }
            else break
        }
    }

    // Écrit à la main par Baha Zlitni
    handleBulletCollisions(){
        for (const bullet of this.entities){
            if(!(bullet instanceof Bullet)) continue

            for (const target of this.entities){
                if(!bullet.canHit(target)) continue

                // Une balle précédente a peut-être déjà détruit cette cible.
                if (!Entity.detectCollision(bullet, target)) continue

                this.emit("bullet-hit-target", { target, bullet })

                // Les balles infligent uniquement des dégâts physiques.
                this.dealDamage(
                    bullet, target, 
                    bullet.effectiveStats.damage ?? 0,
                    "physical", 
                    { critical: bullet.isCritical }
                )

                // Appliquer les effets à l'impact.
                if(target.isActive){
                    for(const effect of bullet.onHitEffects)
                        target.addEffect(effect)
                }
                
                // Supprimer la balle après l'impact.
                this.removeEntity(bullet.id)
                break
            }
        }
    }

    // Écrit à la main par Baha Zlitni
    handleRocketCollisions(){
        for(const rocket of this.entities){
            if(!(rocket instanceof Rocket)) continue
            for(const target of this.entities){
                if(!rocket.canHit(target) || !Entity.detectCollision(rocket, target)) continue
                this.destroy(rocket)
                break
            }
        }
    }

    // Écrit à la main par Baha Zlitni
    handleCollisions(){
        this.handlePlayerObstaclesCollision()
        this.handleRocketCollisions()
        this.handleBulletCollisions()
    }

    // ---------------------------------------------------------------------
    // Nettoyage
    // ---------------------------------------------------------------------
    // Écrit à la main par Baha Zlitni
    cleanupInactiveEntities(){
        for (const entity of this.entities){
            if (entity.isActive) continue
            // Un retrait explicite ne déclenche ni explosion ni fragmentation.
            if (entity.isRemoved) this.removeEntity(entity.id)
            else this.destroy(entity)
        }
    }

    // Écrit à la main par Baha Zlitni
    cleanupObstacles(){
        for (const obstacle of this.entities){
            if(!(obstacle instanceof Obstacle) || !obstacle.isActive) continue
            const x = obstacle.x
            const y = obstacle.y

            const hw = obstacle.width/2
            const hh = obstacle.height/2

            const [vx, vy] = obstacle.vector

            const outside =
                (x + hw < 0 && vx <= 0) ||
                (x - hw > Game.REFERENCE_WIDTH && vx >= 0) ||
                (y + hh < 0 && vy <= 0) ||
                (y - hh > Game.REFERENCE_HEIGHT && vy >= 0)

            if (outside) this.removeEntity(obstacle.id)
        }
    }

    // Écrit à la main par Baha Zlitni
    cleanupExplosions(){
        this.explosions = this.explosions.filter(explosion => !explosion.isExpired)
    }

    // ---------------------------------------------------------------------
    // Simulation
    // ---------------------------------------------------------------------
    // Écrit à la main par Baha Zlitni, Senard Noé et Selim Boudehane
    update(){
        if (!this.isRunning) return

        this.updateTime()
        this.obstacleWaveSystem.update(this.dt)
        this.updateEntities()

        this.updateObstacleMovement()
        this.cleanupObstacles()
        this.updatePlayerMovement()

        this.updatePlayerKeys()
        this.updateAttacks()
        this.handleCollisions()
        this.updateExplosions()
    
        this.cleanupInactiveEntities()
        this.cleanupExplosions()

        this.dropSystem.update(this.dt)
        this.particleSystem.update(this.dt)
        this.combatTextSystem.update(this.dt)
        this.audio.update()

        if (!this.player.isActive){
            this.emit("game-over", { score: this.finalScore, wave: this.obstacleWaveSystem.level })
            this.end()
        }
        this.keysDownOnce = {}
    }

    // ---------------------------------------------------------------------
    // Rendu
    // ---------------------------------------------------------------------
    // Écrit à la main par Baha Zlitni
    renderBackground(){
        const { ctx, canvas, backgroundImage } = this
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        if (backgroundImage.complete && backgroundImage.naturalWidth > 0){
            ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height)
        }
    }

    // Écrit à la main par Baha Zlitni
    renderSprites(){
        for (const entity of this.entities){
            if (!entity.isActive) continue
            const sprite = entity.sprite
            if(!sprite) continue
            if(!sprite.complete || !sprite.naturalWidth) continue

            const rect = entity.boundingRect
            let image = sprite
            if (entity.isSlowed) 
                image = getSlowedFrame(image, this.time)
            
            drawRotatedImage(
                this.ctx,
                image,
                rect.x,
                rect.y,
                rect.width,
                rect.height,
                entity.angle
            )
        }
    }

    // Écrit à la main par Baha Zlitni
    renderBullets(){
        for (const entity of this.entities){
            if (!(entity instanceof Bullet) || !entity.isActive) continue
            drawPixelBullet(this.ctx, entity)
        }
    }

    // Écrit à la main par Baha Zlitni
    renderLasers(){
        for (const entity of this.entities){
            if (!(entity instanceof ArmedEntity)) continue
            for(const laserSource of entity.damageSources){
                if(!(laserSource instanceof LaserSource)) continue
                laserSource.render(this.ctx)
            }
        }
    }

    // Écrit à la main par Baha Zlitni
    renderHPBars(){
        for (const damageableEntity of this.entities){
            if(!(damageableEntity instanceof DamageableEntity)) continue
            if(damageableEntity === this.player) continue
            drawHPBar(this.ctx, damageableEntity)
        }
    }

    // Écrit à la main par Baha Zlitni
    renderEffects(){
        for (const entity of this.entities){
            if (!entity.isActive) continue
            if (entity.isBurning)
                drawBurningEffect(this.ctx, entity, this.time)

            if (entity.isStunned)
                drawStunEffect(this.ctx, entity, this.time)

            if (entity.isSlowed)
                drawSlowedEffect(this.ctx, entity, this.time)

            // Les projectiles sont invulnérables par nature.
            if (entity instanceof Projectile) continue

            const immuneToCC = entity.isImmuneToCrowdControl
            if (entity.isInvulnerable)
                drawBarrierEffect(this.ctx, entity, this.time, GOLD_BARRIER, immuneToCC ? 6 : 0)

            if (immuneToCC)
                drawBarrierEffect(this.ctx, entity, this.time, PURPLE_BARRIER)
        }
    }

    // Écrit à la main par Baha Zlitni
    render(){
        this.renderBackground()
        this.particleSystem.render(this.ctx)
        this.dropSystem.render(this.ctx)
        this.renderSprites()
        this.renderEffects()
        this.renderLasers()
        this.renderBullets()
        for(const explosion of this.explosions) explosion.render(this.ctx)
        this.renderHPBars()
        this.combatTextSystem.render(this.ctx)
        this.combatTextSystem.renderStates(this.ctx, this.entities)
        WaveAnnouncement.render(this.ctx, this.obstacleWaveSystem)

        this.renderFps()
        this.hud.update(!this.isRunning)
    }

    // Écrit à la main par Baha Zlitni
    renderFps(){
        if (!this.showDebug) return
        const timestamp = now()
        if (this.fpsSampleStart === null) this.fpsSampleStart = timestamp
        else this.fpsFrames++
        const elapsed = timestamp - this.fpsSampleStart
        if (elapsed >= 1000){
            this.fps = Math.round(this.fpsFrames*1000/elapsed)
            this.fpsFrames = 0
            this.fpsSampleStart = timestamp
        }
    }    

    // Écrit à la main par Baha Zlitni
    emit(type, detail = {}){
        this.events.dispatchEvent(new CustomEvent(type, { detail }))
    }
}
