// scripts/engine/text/FloatingText.js

class FloatingText {
    static LIFETIME = 850;
    static APPEAR_DURATION = 200;
    static DISAPPEAR_DURATION = 450;

    constructor({ target, lifetime = FloatingText.LIFETIME }) {
        this._target = target;
        this._lifetime = lifetime;
        this._ttl = lifetime;
    }

    get lifetime(){ return this._lifetime; }
    get ttl(){ return this._ttl; }
    get target(){ return this._target; }
    get elapsedTime(){ return this.lifetime - this.ttl; }
    get progress(){ return this.elapsedTime/this.lifetime; }
    get isExpired(){ return this.ttl <= 0; }
    get position(){ return { x: this.target.x, y: this.target.y }; }

    get scale() {
        return TextAnimation.appear(this.elapsedTime, FloatingText.APPEAR_DURATION);
    }

    get opacity() {
        return TextAnimation.disappear(
            this.ttl,
            FloatingText.DISAPPEAR_DURATION
        );
    }

    // ---------------------------------------------------------------------
    // Simulation
    // ---------------------------------------------------------------------

    update(dt) {
        this._ttl = Math.max(0, this.ttl - dt);
    }

    // ---------------------------------------------------------------------
    // Rendering
    // ---------------------------------------------------------------------

    renderContent(ctx) {
        throw new Error("renderContent() must be implemented");
    }

    render(ctx) {
        if (this.isExpired) return;

        const { x, y } = this.position;
        const scale = this.scale;

        ctx.save();

        ctx.translate(Math.round(x), Math.round(y));
        ctx.scale(scale, scale);

        ctx.globalAlpha *= this.opacity;

        this.renderContent(ctx);

        ctx.restore();
    }
}