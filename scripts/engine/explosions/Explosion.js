// scripts/engine/explosions/Shockwave.js

// Handmade
class Explosion {
    constructor(x, y, mechanics, source){
        this._source = source
        this._visuals = source.visuals
        this._elapsedTime = 0
        this._x = x
        this._y = y
        this._shockwaves = mechanics.shockwaves.map(wave =>
            new Shockwave(x, y, wave.radius, wave.speed, wave.power, wave.delay, this.visuals.shockwave)
        )
    }

    get source(){ return this._source }
    get visuals(){ return this._visuals }
    get x(){ return this._x }
    get y(){ return this._y }
    get elapsedTime(){ return this._elapsedTime }
    get isExpired(){ return this.shockwaves.every(shockwave => shockwave.isExpired) }

    get shockwaves(){ return this._shockwaves }

    update(dt){
        this._elapsedTime += dt
        for(const wave of this.shockwaves){
            if(wave.isExpired || this.elapsedTime < wave.delay) continue
            if(!wave.hasStarted) wave.start()
            wave.update(Math.min(dt, this.elapsedTime - wave.delay))
        }
    }

    render(ctx){
        const first = this.shockwaves[0]
        if(first?.isActive)
            drawPixelExplosion(ctx, this.x, this.y, first.maxRadius, first.progress, this.visuals)

        for(const shockwave of this._shockwaves)
            shockwave.render(ctx)
    }
}
