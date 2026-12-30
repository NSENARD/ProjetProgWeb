// scripts/engine/GameAudio.js

// Architecture par Baha Zlitni, implémentation par Senard Noé
class GameAudio {
    static FPS = 24
    static INTERVAL = 1000/GameAudio.FPS
    static LASER_START_SRC = "laser/start-laser.mp3"
    static LASER_LOOP_SRC = null
    static GAME_OVER_SRC = "game/game-over.mp3"

    static start(audio){
        if(!audio.src) return
        audio.currentTime = 0
        GameAudio.resume(audio)
    }
    static stop(audio){
        audio.pausedByGame = false
        if(!audio.src) return
        audio.currentTime = 0
        audio.pause()
    }
    static resume(audio){
        audio.pausedByGame = false
        if(!audio.src) return
        audio.play().catch(error => {
            if(error.name !== "AbortError")
                console.warn(error)
        })
    }
    static pause(audio){
        if(!audio.src || audio.paused || audio.ended || audio.error) return
        audio.pausedByGame = true
        audio.pause()
    }

    constructor(game){
        this._game = game
        this._lastUpdateTime = 0
        this._music = document.getElementById("game-music")
        this._sfx = []
        this._lasers = new Map()
        this.bindEvents()
    }

    get game(){ return this._game }
    get events(){ return this._game.events }

    bindEvents(){
        const events = this.events

        events.addEventListener("player-died", e => this.playPlayerDied(e.detail.player))
        events.addEventListener("laser-started", e => this.startLaserSfx(e.detail.laserSource))

        events.addEventListener("ultimate-used", e => this.playUltimateUsed(e.detail.player))
        events.addEventListener("bullet-shot", e => this.playBulletShot(e.detail.bullet))
        events.addEventListener("rocket-shot", e => this.playRocketShot(e.detail.rocket))

        events.addEventListener("wave-levelup", e => this.playWaveLevelUp(e.detail.level))
        events.addEventListener("player-collision", e => this.playPlayerCollision(e.detail.player, e.detail.entity))
        events.addEventListener("entity-destroyed", e => this.playEntityDestroyed(e.detail.entity))
        events.addEventListener("bullet-hit-target", e => this.playBulletHitTarget(e.detail.target, e.detail.bullet))

        events.addEventListener("game-started", () => this.gameStarted())
        events.addEventListener("game-paused", () => this.gamePaused())
        events.addEventListener("game-resumed", () => this.gameResumed())
        events.addEventListener("game-ended", () => this.gameEnded())

        events.addEventListener("levelup", e => this.playLevelUp(e.detail.level))
    }

    clearSounds(){
        GameAudio.stop(this._music)
        for(const sfx of this._sfx)
            GameAudio.stop(sfx)

        this._sfx.length = 0
        this._lasers.clear()
    }

    createSfx(src, loop = false){
        if(!src) return null
        const audio = new Audio(`./assets/audio/sfx/${src}`)
        audio.loop = loop
        this._sfx.push(audio)
        return audio
    }

    playSfx(src, loop = false){
        const audio = this.createSfx(src, loop)
        if(audio) GameAudio.start(audio)
        return audio
    }

    startLaserSfx(laserSource){
        if(!GameAudio.LASER_START_SRC && !GameAudio.LASER_LOOP_SRC) return
        let data = this._lasers.get(laserSource.id)
        if(!data){
            const loopAudio = this.createSfx(GameAudio.LASER_LOOP_SRC, true)
            data = { laserSource, loopAudio, startAudio: null, active: false }
            this._lasers.set(laserSource.id, data)
        }

        if(data.active) this.stopLaserSfx(data)
        data.active = true
        data.startAudio = this.playSfx(GameAudio.LASER_START_SRC)
        const { startAudio, loopAudio } = data
        if(!loopAudio) return
        if(!startAudio){
            GameAudio.start(loopAudio)
            return
        }

        // Un tir interrompu pendant le démarrage ne doit pas lancer la boucle.
        startAudio.onended = startAudio.onerror = () => {
            if(this._lasers.get(laserSource.id) === data && laserSource.isActive && this.game.isRunning)
                GameAudio.start(loopAudio)
        }
    }

    stopLaserSfx(data){
        data.active = false
        if(data.startAudio){
            data.startAudio.onended = data.startAudio.onerror = null
            GameAudio.stop(data.startAudio)
            this._sfx = this._sfx.filter(sfx => sfx !== data.startAudio)
            data.startAudio = null
        }
        if(data.loopAudio) GameAudio.stop(data.loopAudio)
    }

    removeLaserSfx(id){
        const data = this._lasers.get(id)
        if(!data) return
        this.stopLaserSfx(data)
        this._lasers.delete(id)
        this._sfx = this._sfx.filter(sfx => sfx !== data.loopAudio)
    }

    gameStarted(){
        GameAudio.start(this._music)
        for(const sfx of this._sfx)
            GameAudio.start(sfx)
    }

    gamePaused(){
        GameAudio.pause(this._music)
        for(const sfx of this._sfx)
            GameAudio.pause(sfx)
    }

    gameResumed(){
        this.updateLasers()
        if(this._music.pausedByGame) GameAudio.resume(this._music)
        for(const audio of this._sfx)
            if(audio.pausedByGame) GameAudio.resume(audio)
    }

    gameEnded(){
        this.clearSounds()
        if(!this.game.player.isAlive) this.playSfx(GameAudio.GAME_OVER_SRC)
    }

    playEntityDestroyed(entity){
        if(entity instanceof RockyMeteorite){
            // TODO
        }
        else if(entity instanceof VolcanicMeteorite){
            // TODO
        }
        else if(entity instanceof MetallicMeteorite){
            // TODO
        }
        else if(entity instanceof CrystalMeteorite){
            // TODO
        }
        else if(entity instanceof Rocket){
            // Rocket detonation
            if(entity.isCritical){
                // TODO
            }
            else {
                // TODO
            }
        }
    }

    playLevelUp(level){
        this.playSfx("player/player-level-up.mp3")
    }

    playWaveLevelUp(level){
        // TODO
    }

    playBulletShot(bullet){
        if(!(bullet instanceof Bullet)) return
        // TODO
        if(bullet.isCritical){
            this.playSfx("bullet/bullet-shot-critical.mp3")
        }
        else {
            this.playSfx("bullet/bullet-shot.mp3")
        }
    }

    playBulletHitTarget(target, bullet){
        if(!(bullet instanceof Bullet)) return
        const isCritical = bullet.isCritical
        if(target instanceof RockyMeteorite){
            // TODO
            if(isCritical){

            }
            else {

            }
        }
        else if(target instanceof RockyMeteorite){
            // TODO
            if(isCritical){

            }
            else {

            }
        }
        else if(target instanceof MetallicMeteorite){
            // TODO
            if(isCritical){

            }
            else {

            }
        }
        else if(target instanceof CrystalMeteorite){
            // TODO
            if(isCritical){

            }
            else {

            }
        }
    }

    playRocketShot(rocket){
        if(!(rocket instanceof Rocket)) return

        // TODO
        if(rocket.isCritical){
            this.playSfx("rocket/rocket-launch-critical.mp3")
        }
        else {
            this.playSfx("rocket/rocket-launch.mp3")
        }
    }

    playUltimateUsed(player){
        if(!(player instanceof Player)) return
        // TODO
    }

    playPlayerDied(player){
        if(!(player instanceof Player)) return
        // TODO
    }

    playPlayerCollision(player, entity){
        if(!(player instanceof Player)) return

        if(entity instanceof RockyMeteorite){
            // TODO
        }
        else if(entity instanceof RockyMeteorite){
            // TODO
        }
        else if(entity instanceof MetallicMeteorite){
            // TODO
        }
        else if(entity instanceof CrystalMeteorite){
            // TODO
        }
    }

    updateLasers(){
        for(const [id, data] of this._lasers){
            const { laserSource, loopAudio } = data
            const parent = laserSource.parent

            if(loopAudio?.error || laserSource.isRemoved || parent.isRemoved ||
                (parent instanceof DamageableEntity && !parent.isAlive)){
                this.removeLaserSfx(id)
                continue
            }

            if(laserSource.isActive && !data.active)
                this.startLaserSfx(laserSource)

            else if(!laserSource.isActive && data.active)
                this.stopLaserSfx(data)
        }
    }

    update(force){
        const t = now()
        if (!force && t - this._lastUpdateTime < GameAudio.INTERVAL)
            return

        this._lastUpdateTime = t

        this.updateLasers()
        this._sfx = this._sfx.filter(sfx => !sfx.error && (sfx.loop || !sfx.ended))
    }
}
