// scripts/engine/text/XPText.js

// Écrit à la main par Baha Zlitni avec l'aide de l'IA pour le rendu
class XPText extends FloatingText {
    static COLOR = "#C084FC"
    static FONT_SIZE = 14

    constructor({ target, amount }) {
        super({ target })
        this._amount = amount
    }

    get amount(){ return this._amount }

    renderContent(ctx) {
        const text = `+${Math.round(this.amount)} XP`

        ctx.font = `bold ${XPText.FONT_SIZE}px monospace`
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"

        ctx.fillStyle = XPText.COLOR
        ctx.strokeStyle = "#080A10"
        ctx.lineWidth = 3
        ctx.lineJoin = "round"

        ctx.strokeText(text, 0, 0)
        ctx.fillText(text, 0, 0)
    }
}