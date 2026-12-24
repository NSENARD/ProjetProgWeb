class Shockwave {
    static MIN_STROKE_THICKNESS = 1;
    static MAX_STROKE_THICKNESS = 5;
    static THICKNESS_SCALING = 0.2;

    constructor(x, y, maxRadius, velocity, power, delay = 0, visuals = {}){
        this._x = x;
        this._y = y;
        this._power = power;
        this._velocity = velocity;
        this._radius = 0;
        this._maxRadius = maxRadius;
        this._delay = delay;
        this._visuals = visuals;
        this._hitIds = new Set();

        this._hasStarted = false;
    }
    get x(){ return this._x; }
    get y(){ return this._y; }
    get radius(){ return this._radius; }
    get progress(){ return this.radius/this.maxRadius; }
    get visuals(){ return this._visuals; }
    get delay(){ return this._delay; }
    get circle(){ return { cx: this.x, cy: this.y, radius: this.radius }; }
    get power(){ return this._power; }
    get velocity(){ return this._velocity; }
    get maxRadius(){ return this._maxRadius; }
    get isExpired(){ return this._radius >= this._maxRadius; }
    get hasStarted(){ return this._hasStarted; }

    get isActive(){ return this._hasStarted && !this.isExpired; }

    start(){
        this._hasStarted = true;
    }

    tryHit(entity){
        if(!this.isActive || this._hitIds.has(entity.id)) return false;
        if(!detectCircleCollision(this.circle, entity.hitbox)) return false;
        this._hitIds.add(entity.id);
        return true;
    }

    update(dt){
        if(!this.isActive) return;
        this._radius = Math.min(this._radius + dt*this._velocity/1000, this._maxRadius);
    }

    render(ctx){
        if(!this.isActive) return;

        const strokeThickness = clamp(
            Shockwave.MIN_STROKE_THICKNESS,
            Shockwave.MIN_STROKE_THICKNESS +
                Math.floor(Math.sqrt(this.power) * Shockwave.THICKNESS_SCALING),
            Shockwave.MAX_STROKE_THICKNESS
        );

        const { color, highlight, opacity = 1 } = this.visuals;

        ctx.save();
        ctx.translate(Math.round(this.x), Math.round(this.y));
        ctx.globalAlpha *= opacity*(1 - this.progress**2);
        ctx.fillStyle = color ?? "#FFFFFF";
        drawPixelCircle(ctx, 0, 0, this.radius + 2, strokeThickness + 4);
        if(highlight){
            ctx.fillStyle = highlight;
            drawPixelCircle(ctx, 0, 0, this.radius, strokeThickness);
        }

        ctx.restore();
    }
}
