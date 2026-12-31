// scripts/engine/explosions/Shockwave.js

// Écrit à la main par Baha Zlitni
class Shockwave {
    static MIN_STROKE_THICKNESS = 1
    static MAX_STROKE_THICKNESS = 5
    static THICKNESS_SCALING = 0.2
    static UNIVERSAL_SHOCKWAVE_SPEED = 400

    constructor({ x, y, radius, power, onHitEffects = [], delay = 0, visuals = {}}){
        this._x = x
        this._y = y
        this._power = power
        this._maxRadius = radius
        this._delay = delay
        this._visuals = visuals
        this._onHitEffects = onHitEffects
        this._hitIds = new Set()

        this._hasStarted = false
        this._canHit = false
        this._t = 0
    }
    get x(){ return this._x }
    get y(){ return this._y }
    get t(){ return this._t }
    get radius(){ return this._t*this.speed/1000 }
    get progress(){ return this.radius/this.maxRadius }
    get visuals(){ return this._visuals }
    get onHitEffects(){ return this._onHitEffects }
    get delay(){ return this._delay }
    get circle(){ return { cx: this.x, cy: this.y, radius: this.radius } }
    get power(){ return this._power }
    get speed(){ return Shockwave.UNIVERSAL_SHOCKWAVE_SPEED }
    get maxRadius(){ return this._maxRadius }
    get isExpired(){ return this.radius >= this._maxRadius }
    get hasStarted(){ return this._hasStarted }

    get isActive(){ return this._hasStarted && !this.isExpired }

    start(){
        this._hasStarted = true
    }

    tryHit(entity){
        if(!this._canHit || !entity.isActive || this._hitIds.has(entity.id)) return false
        if(!detectCircleCollision(this.circle, entity.hitbox)) return false
        for(const effect of this.onHitEffects) entity.addEffect(new Effect(effect))
        this._hitIds.add(entity.id)
        return true
    }

    update(dt){
        this._canHit = this.isActive
        if(!this._canHit) return
        this._t += dt
    }

    render(ctx){
        if(!this.isActive) return

        const { 
            color = "#777777", 
            highlight = "#FFFFFF", 
            thickness = 1, 
            opacity = 1 
        } = this.visuals

        ctx.save()
        ctx.translate(Math.round(this.x), Math.round(this.y))
        ctx.globalAlpha *= opacity*(1 - this.progress**2)
        ctx.fillStyle = color
        drawPixelCircle(ctx, 0, 0, this.radius + 2, thickness + 4)
        ctx.fillStyle = highlight
        drawPixelCircle(ctx, 0, 0, this.radius, thickness)
    
        ctx.restore()
    }
}
