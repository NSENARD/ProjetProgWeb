// scripts/engine/text/DamageText.js

// Handmade
class DamageText extends FloatingText {
    static COLORS = {
        physical: "#FF5252",
        magic: "#42BFFF",
        true: "#E5E7EB"
    }

    static FONT_SIZE = 18
    static MIN_DAMAGE_THRESHOLD = 0.1

    constructor({ target, amount, type, critical = false }) {
        super({ target })
        this._amount = amount
        this._type = type
        this._critical = critical
    }

    get amount(){ return this._amount }
    get type(){ return this._type }
    get critical(){ return this._critical }
    get color(){ return DamageText.COLORS[this.type] ?? "#FFFFFF" }

    // Handmade
    get text() {
        if (this.amount < 0.1) return `<0.1`
        return String(format(this.amount, this.amount < 1 ? 2 : this.amount < 10 ? 1 : 0))
    }

    // Given by ChatGPT
    renderContent(ctx) {
        const text = this.text
        const fontSize = DamageText.FONT_SIZE
        const fontWeight = this.critical ? "bold" : "normal"

        ctx.font = `${fontWeight} ${fontSize}px monospace`
        ctx.textAlign = "left"
        ctx.textBaseline = "middle"

        ctx.fillStyle = this.color
        ctx.strokeStyle = "#080A10"
        ctx.lineWidth = 3
        ctx.lineJoin = "round"

        const textWidth = ctx.measureText(text).width

        const iconRadius = fontSize*0.35
        const iconGap = 4

        const iconWidth = this.critical
            ? iconRadius*2 + iconGap
            : 0

        const totalWidth = textWidth + iconWidth
        const tx = -totalWidth/2

        ctx.strokeText(text, tx, 0)
        ctx.fillText(text, tx, 0)

        if (this.critical) {
            drawCriticalIcon(
                ctx,
                tx + textWidth + iconGap + iconRadius,
                0,
                iconRadius
            )
        }
    }
}