// scripts/engine/text/LevelUpText.js

// Écrit à la main par Baha Zlitni avec l'aide de l'IA pour le rendu
class LevelUpText extends FloatingText {
    static COLOR = "#FFD700"
    static FONT_SIZE = 18
    static LIFETIME = 1600

    constructor({ target, level }) {
        super({ target, lifetime: LevelUpText.LIFETIME })
        this._level = level
    }

    get level(){ return this._level }

    // Fourni par ChatGPT
    renderContent(ctx) {
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"

        ctx.fillStyle = LevelUpText.COLOR
        ctx.strokeStyle = "#080A10"
        ctx.lineWidth = 3
        ctx.lineJoin = "round"

        ctx.font = `bold ${LevelUpText.FONT_SIZE}px monospace`

        ctx.strokeText("LEVEL UP!", 0, -7)
        ctx.fillText("LEVEL UP!", 0, -7)

        ctx.font = "bold 12px monospace"

        ctx.strokeText(`LEVEL ${this.level}`, 0, 10)
        ctx.fillText(`LEVEL ${this.level}`, 0, 10)
    }
}