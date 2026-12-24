// scripts/engine/text/DamageText.js

class DamageText extends FloatingText {
    static COLORS = {
        physical: "#FF5252",
        magic: "#42BFFF",
        true: "#E5E7EB"
    };

    static FONT_SIZE = 18;

    constructor({ target, amount, type, critical = false }) {
        super({ target });
        this._amount = amount;
        this._type = type;
        this._critical = critical;
    }

    get amount(){ return this._amount; }
    get type(){ return this._type; }
    get critical(){ return this._critical; }
    get color(){ return DamageText.COLORS[this.type] ?? "#FFFFFF"; }

    get text() {
        if (this.amount < 0.01)
            return "<0.01";

        if (this.amount < 1)
            return String(Number(this.amount.toFixed(2)));

        return String(Math.round(this.amount));
    }

    drawCriticalIcon(ctx, x, y, radius) {
        const spikes = 12;

        ctx.beginPath();

        for (let i = 0; i < spikes*2; i++) {
            const angle = i*Math.PI/spikes;

            const r = i%2 === 0
                ? radius
                : radius*0.45;

            const px = x + Math.cos(angle)*r;
            const py = y + Math.sin(angle)*r;

            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }

        ctx.closePath();
        ctx.stroke();
        ctx.fill();
    }

    renderContent(ctx) {
        const text = this.text;
        const fontSize = DamageText.FONT_SIZE;
        const fontWeight = this.critical ? "bold" : "normal";

        ctx.font = `${fontWeight} ${fontSize}px monospace`;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";

        ctx.fillStyle = this.color;
        ctx.strokeStyle = "#080A10";
        ctx.lineWidth = 3;
        ctx.lineJoin = "round";

        const textWidth = ctx.measureText(text).width;

        const iconRadius = fontSize*0.35;
        const iconGap = 4;

        const iconWidth = this.critical
            ? iconRadius*2 + iconGap
            : 0;

        const totalWidth = textWidth + iconWidth;
        const tx = -totalWidth/2;

        ctx.strokeText(text, tx, 0);
        ctx.fillText(text, tx, 0);

        if (this.critical) {
            this.drawCriticalIcon(
                ctx,
                tx + textWidth + iconGap + iconRadius,
                0,
                iconRadius
            );
        }
    }
}