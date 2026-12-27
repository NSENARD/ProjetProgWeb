// scripts/ui/in-game/GameDialog.js

// Écrit à la main par Selim Boudehane avec l'aide de Baha Zlitni, relu par Senard Noé
class GameDialog {
    static COUNTER_ANIMATION_FPS = 24
    static COUNTER_ANIMATION_INTERVAL = 1000 / GameDialog.COUNTER_ANIMATION_FPS
    static COUNTER_ANIMATION_DURATION = 1500

    static easeInOutCubic(t) {
        return t < 0.5 ? 4*t**3 : 1 - Math.pow(-2*t + 2, 3)/2
    }

    constructor(game) {
        this._game = game

        this.dialog = document.getElementById("game-dialog")
        this.title = document.getElementById("game-dialog-title")
        this.actionButton = document.getElementById("game-dialog-action-button")

        this.scoreLabel = document.getElementById("game-dialog-score-count")
        this.waveLabel = document.getElementById("game-dialog-wave-label")

        this._scoreCounter = {
            t: 0,
            interval: null
        }
        this.bindEvents()
    }


    get game() { return this._game }
    get events() { return this._game.events }


    resetScoreCounter() {
        if (this._scoreCounter.interval)
            clearInterval(this._scoreCounter.interval)
        
        this._scoreCounter = {
            t: 0,
            interval: null
        }
    }


    close() {
        this.actionButton.onclick = null
        this.resetScoreCounter()
        this.dialog.style.display = "none"
    }

    bindEvents() {
        const events = this.events

        const show = event => {
            const paused = event.type === "game-paused"
            const score = event.detail.score

            this.title.innerText = paused ? "Game Paused" : "Game Over"
            this.actionButton.innerText = paused ? "Resume Game" : "Play Again"
            this.actionButton.onclick = () => paused ? this.game.resumeGame() : this.game.start()
            this.dialog.style.display = "block"
            this.waveLabel.innerText = `WAVE ${event.detail.wave}`

            this.resetScoreCounter()
            this.scoreLabel.innerText = paused ? score : "0"
            if (paused) return

            this._scoreCounter.interval = setInterval(() => {
                this._scoreCounter.t += GameDialog.COUNTER_ANIMATION_INTERVAL

                const progress = Math.min(1, this._scoreCounter.t/GameDialog.COUNTER_ANIMATION_DURATION)
                const eased = GameDialog.easeInOutCubic(progress)

                this.scoreLabel.innerText = Math.round(score * eased)

                if (progress >= 1) {
                    clearInterval(this._scoreCounter.interval)
                    this.scoreLabel.innerText = score
                    this.resetScoreCounter()
                }
            }, GameDialog.COUNTER_ANIMATION_INTERVAL)
        }

        events.addEventListener("game-over", show)
        events.addEventListener("game-paused", show)
    }
}
