class LaserSource extends DamageSource {
    static EXHAUSTION_THRESHOLD_FLAT = 20;
    static MIN_LAMBDA = 450;
    static MAX_LAMBDA = 700;

    static MIN_WIDTH = 3;
    static MAX_WIDTH = 15;

    constructor({
        id,
        parent,
        x = 0.5,
        y = 0,
        angle = 0,
        baseStats = {}
    }){
        super({
            id,
            parent,
            x,
            y,
            angle,

            baseStats: {
                power: 50,
                powerMultiplier: 1,
                manaConsumption: 30,
                lambda: 700,
                ...baseStats
            }
        });

        this._beamLength = Infinity;
        this._isExhausted = false;
        this._isActivated = false;
    }

    get beamLength(){ return this._beamLength; }
    get isExhausted(){ return this._isExhausted; }
    get isActive(){ return this._isActivated && !this._isExhausted; }
    get power(){
        const parentPower = this.parent.effectiveStats.power ?? 0;
        const localPower = this.effectiveStats.power ?? 0;
        const multiplier = this.effectiveStats.powerMultiplier ?? 0;
        return parentPower*multiplier + localPower;
    }
    get lambda(){ return clamp(LaserSource.MIN_LAMBDA, this.effectiveStats.lambda ?? 1, LaserSource.MAX_LAMBDA); }
    get dps(){ return this.power*LaserSource.MAX_LAMBDA/this.lambda; }
    get ray(){ return { x: this.x, y: this.y, vector: this.vector } }
    get exhaustionThreshold(){
        return Math.min(
            LaserSource.EXHAUSTION_THRESHOLD_FLAT,
            0.1*(this.parent.effectiveStats.maxMana ?? 0)
        )
    }

    activate(){ this._isActivated = true; }
    disactivate(){ this._isActivated = false; }

    fire(dt, entities, applyDamage){
        if(!this.isActive || this.dps === 0) return;

        const manaConsumption = this.effectiveStats.manaConsumption;
        const manaSpent = Math.min(manaConsumption*dt/1000, this.parent.mana ?? 0);
        if(manaSpent === 0) return;

        const activeDt = manaSpent/manaConsumption;

        this._beamLength = Infinity;
        let target = null;
        const ray = this.ray;
        for(const entity of entities){
            // Target only damageable entities.
            if(!(entity instanceof DamageableEntity)) 
                continue;

            // Do not target dead entities.
            if(!entity.isAlive) 
                continue;

            // Do not target parent.
            if(entity === this.parent) 
                continue;

            // Do not target friendly objects.
            if(entity.parent === this.parent || entity.ownerId === this.parent.id)
                continue;

            const d = intersectRayShape(ray, entity.hitbox);
            if(d !== null && d < this._beamLength){
                this._beamLength = d;
                target = entity;
            }
        }

        if(target)
            applyDamage(this, target, this.dps*activeDt, "magic");

        this.parent.spendMana(manaSpent);
        this._isExhausted = this.parent.mana === 0;
    }

    update(dt){
        super.update(dt);
        this._isExhausted = this._isExhausted && this.parent.mana < this.exhaustionThreshold;
    }

    render(ctx){
        if(!this.isActive) return;
        const WIDTH_SCALING = 0.3;

        const lambda = this.lambda;
        const power = this.power;
    
        const { x, y, vector } = this.ray;
        const [vx, vy] = vector;

        if(vx === 0 && vy === 0) return;

        const angle = Math.atan2(vy, vx);

        // Calculate visual width based on power.
        const width = Math.min(
            LaserSource.MAX_WIDTH,
            LaserSource.MIN_WIDTH + Math.floor(Math.sqrt(power) * WIDTH_SCALING)
        );

        // Normalize wavelength between 0 and 1.
        const t = Math.max(0, Math.min(1,
            (lambda - LaserSource.MIN_LAMBDA) / (LaserSource.MAX_LAMBDA - LaserSource.MIN_LAMBDA)
        ));

        // Red -> Orange -> Yellow -> Green -> Cyan -> Blue
        const hue = Math.round(240 * (1 - t));

        // Extend infinite beams beyond the canvas.
        const beamLength = Number.isFinite(this.beamLength)
            ? this.beamLength
            : Math.hypot(Game.REFERENCE_WIDTH, Game.REFERENCE_HEIGHT);

        ctx.save();

        ctx.translate(Math.round(x), Math.round(y));
        ctx.rotate(angle);

        // Dark outline
        ctx.fillStyle = `hsl(${hue}, 100%, 30%)`;
        ctx.fillRect(0, -width / 2, beamLength, width);

        // Saturated body
        const bodyWidth = Math.max(1, width - 2);

        ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
        ctx.fillRect(0, -bodyWidth / 2, beamLength, bodyWidth);

        // Bright core
        const coreWidth = Math.max(1, Math.floor(width * 0.3));

        ctx.fillStyle = `hsl(${hue}, 100%, 82%)`;
        ctx.fillRect(0, -coreWidth / 2, beamLength, coreWidth);

        ctx.restore();
    }
}
