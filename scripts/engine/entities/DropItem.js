// scripts/engine/entities/DropItem.js

// Écrit à la main par Baha Zlitni 
// Ici j'ai eu l'expérience pour écrire le rendering entièrement à la main
// sans utiliser l'IA
class DropItem extends Entity {
    static WIDTH = 32
    static ROMAN = ["I", "II", "III", "IV", "V"]
    static COLORS = ["#D5D9E0", "#54B8FF", "#FF6262", "#C77DFF", "#FFD447"]
    static TIER_FONT_SIZE = 11

    static FLICKER_FREQUENCY = 3
    static FLICKER_PROGRESS_THRESHOLD = 0.25
    static FLICKER_STAGES = 4

    constructor({ id, x, y, category, tier, duration = 10000, vector, baseStats }){
        super({
            id, x, y, width: DropItem.WIDTH, height: DropItem.WIDTH,
            baseStats: { speed: 0, size: 1, ...baseStats, slowResistance: 1 },
            baseTags: [],
            vector,
            hitbox: null,
            shape: "circle",
            spriteSrc: category === Effect.CATEGORIES.BUFF ? "drops/buff-capsule" : "drops/nerf-capsule"
        })

        this._category = category
        this._tier = tier
        this._duration = duration
        this._ttl = duration
    }

    get duration(){ return this._duration }
    get ttl(){ return clamp(0, this._ttl, this.duration) }
    get progress(){ return this.duration === 0 ? 1 : this.ttl/this.duration}
    get isExpired(){ return this._ttl <= 0 }
    get isActive(){ return super.isActive && !this.isExpired }
    get angle(){ return -Math.PI/2 }
    get tier(){ return this._tier }
    get category(){ return this._category }
    get roman(){ return DropItem.ROMAN[this.tier - 1] ?? "??" }
    get color(){ return DropItem.COLORS[this.tier - 1] ?? "#FFFFFF" }

    // Ca l'air IA, mais c'est fait entièrement à la main.
    get opacity(){
        const x = this.progress
        if(x > DropItem.FLICKER_PROGRESS_THRESHOLD) return 1
        const stage = Math.ceil(DropItem.FLICKER_STAGES*(1 - x/DropItem.FLICKER_PROGRESS_THRESHOLD))
        const f = DropItem.FLICKER_FREQUENCY*2**stage
        return Math.sin(f*this.ttl/1000) >= 0 ? 1 : 0.5
    }

    updateActive(dt){
        super.updateActive(dt)
        this._ttl -= Math.min(dt, this._ttl)

        const [dx, dy] = this.vector
        const d = dt*(this.effectiveStats.speed ?? 0)/1000
        this.x += d*dx
        this.y += d*dy
    }

    // Ca l'air IA, mais c'est fait entièrement à la main.
    render(ctx){
        if(!this.isActive) return
        const { x, y, width, height } = this.boundingRect
        const w = Math.round(width)
        const h = Math.round(height)
        const left = Math.round(x + (width - w)/2)
        const top = Math.round(y + (height - h)/2)

        ctx.save()

        ctx.globalAlpha = this.opacity
        ctx.translate(left + w/2, top + h/2)
        ctx.drawImage(this.sprite, -w/2, -h/2, w, h)

        const text = this.roman

        ctx.font = `bold ${DropItem.TIER_FONT_SIZE}px monospace`
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"

        ctx.fillStyle = this.color
        ctx.strokeStyle = "#000000"
        ctx.lineWidth = 2
        ctx.lineJoin = "round"

        const textY = h/2 + DropItem.TIER_FONT_SIZE/2 + 2
        ctx.strokeText(text, 0, textY)
        ctx.fillText(text, 0, textY)

        ctx.restore()
    }
}
