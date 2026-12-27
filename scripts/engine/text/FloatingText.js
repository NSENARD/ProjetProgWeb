// scripts/engine/text/FloatingText.js

// Écrit à la main par Baha Zlitni avec l'aide de l'IA pour le rendu
class FloatingText {
    // Proposé par ChatGPT
    static LIFETIME = 750
    static APPEAR_DURATION = 200
    static DISAPPEAR_DURATION = 450

    // Écrit à la main
    constructor({ target, lifetime = FloatingText.LIFETIME }) {
        this._target = target
        this._lifetime = lifetime
        this._ttl = lifetime
    }

    get lifetime(){ return this._lifetime }
    get ttl(){ return this._ttl }
    get target(){ return this._target }
    get elapsedTime(){ return this.lifetime - this.ttl }
    get progress(){ return this.elapsedTime/this.lifetime }
    get isExpired(){ return this.ttl <= 0 }
    get position(){ return this.target.position }
    get scale() {
        return TextAnimation.appear(this.elapsedTime, FloatingText.APPEAR_DURATION)
    }
    get opacity() {
        return TextAnimation.disappear(
            this.ttl,
            FloatingText.DISAPPEAR_DURATION
        )
    }

    update(dt){
        this._ttl = Math.max(0, this.ttl - dt)
    }

    renderContent(ctx){
        throw new Error("renderContent must be implemented")
    }

    render(ctx) {
        if (this.isExpired) return

        const { x, y } = this.position
        const scale = this.scale

        ctx.save()

        ctx.translate(Math.round(x), Math.round(y))
        ctx.scale(scale, scale)
        ctx.globalAlpha *= this.opacity
        this.renderContent(ctx)

        ctx.restore()
    }
}