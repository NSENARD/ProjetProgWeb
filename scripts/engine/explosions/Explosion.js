// scripts/engine/explosions/Explosion.js

// Écrit à la main par Baha Zlitni
class Explosion {
    constructor({ x, y, source, explosion, exploder = null }){
        this._source = source
        this._elapsedTime = 0
        this._x = x
        this._y = y
        this._shockwaves = explosion.shockwaves == null ? [] 
            : explosion.shockwaves.map(shockwave =>
                new Shockwave({ x, y, ...shockwave })
            )
            
        this._emission = explosion.emission
        this._exploder = exploder
    }

    get source(){ return this._source }
    get x(){ return this._x }
    get y(){ return this._y }
    get elapsedTime(){ return this._elapsedTime }
    get isExpired(){ return !this._exploder && this.shockwaves.every(shockwave => shockwave.isExpired) }

    get shockwaves(){ return this._shockwaves }
    get emission(){ return this._emission }

    update(dt){
        if(this.emission && this._exploder)
            this._exploder({ x: this.x, y: this.y, emission: this.emission })
        this._exploder = null
        
        this._elapsedTime += dt
        for(const wave of this.shockwaves){
            if(this.elapsedTime < wave.delay) continue
            if(!wave.hasStarted) wave.start()
            wave.update(Math.min(dt, this.elapsedTime - wave.delay))
        }
    }

    render(ctx){
        if(this.shockwaves.length > 0){
            const firstShockwave = this.shockwaves[0]
            if(firstShockwave.isActive && this.source?.visuals?.fire)
                drawPixelExplosion(ctx, this.x, this.y, first.maxRadius, firstShockwave.progress, this.source.visuals)
        }

        for(const shockwave of this._shockwaves)
            shockwave.render(ctx)
    }
}
