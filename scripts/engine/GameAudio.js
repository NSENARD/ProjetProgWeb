// scripts/engine/GameAudio.js

// Réalisé par Baha Zlitni et Senard Noé
class GameAudio {
    constructor(game){
        this._audio = document.getElementById("game-audio")
        this._music = document.getElementById("game-music")
        this._game = game
    }

    get game(){ return this._game }
    get events(){ return this._game.events }

    startMusic(){
        // TODO
    }

    pauseMusic(){
        // TODO
    }

    resumeMusic(){
        // TODO
    }

    playSound(sound){
        // TODO
    }

    bindEvents(){
        const events = this.events

        events.addEventListener("player-died", () => this.playPlayerDied())
        events.addEventListener("player-used-laser", () => this.playLaser())
        events.addEventListener("player-used-rocket", () => this.playRocketShooting())
        events.addEventListener("player-used-ultimate", () => this.playPlayerUsedUltimate())
        events.addEventListener("player-shot-bullet", e => this.playBulletShot(e.detail.isCritical))

        events.addEventListener("wave-result-annouced", e => this.playWaveResult(e.detail.result))
        events.addEventListener("meteorite-destroyed", e => this.playMeteoriteDestroyed(e.detail.type))
        events.addEventListener("rocket-detonated", e => this.playMeteoriteDestroyed(e.detail.type))
        events.addEventListener("bullet-hit-meteorite", e => this.playBulletHitMeteorite(e.detail.type, e.detail.isCritical))

        events.addEventListener("game-started", () => this.startMusic())
        events.addEventListener("game-paused", () => this.pauseMusic())
        events.addEventListener("game-resumed", () => this.resumeMusic())
        events.addEventListener("game-ended", () => this.pauseMusic())
    }

    playMeteoriteDestroyed(type){
        switch(type){
            case "rocky":
                // TODO
            case "crystal":
                // TODO
            case "volcanic":
                // TODO
            case "metallic":
                // TODO
            default: return
        }
    }

    playWaveResult(result){
        switch(result){
            case "EXTRA_ORDINARY":
                // TODO
            case "AMAZING":
                // TODO
            case "GREAT":
                // TODO
            case "NICE":
                // TODO
            case "WAVE_CLEARED":
                // TODO
            default: return
        }
    }

    playBulletShot(isCritical){
        // TODO
        if(isCritical){

        }
        else {

        }
    }

    playBulletHitMeteorite(type, isCritical){
        // TODO
        switch(type){
            case "rocky":
                // TODO
                if(isCritical){

                }
                else {

                }
            case "crystal":
                // TODO
                if(isCritical){

                }
                else {

                }
            case "volcanic":
                // TODO
                if(isCritical){

                }
                else {

                }
            case "metallic":
                // TODO
                if(isCritical){

                }
                else {

                }
            default: return
        }

    }

    playRocketShooting(){
        // TODO
    }

    playRocketDetonated(){
        // TODO
    }

    playPlayerUsedUltimate(){
        // TODO
    }

    playPlayerDied(){
        // TODO
    }

    playLaser(){
        // TODO
    }
}