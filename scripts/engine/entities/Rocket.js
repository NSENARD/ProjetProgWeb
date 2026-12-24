class Rocket extends Projectile {
    static DEFAULT_ANGULAR_VELOCITY = 2*Math.PI; // Maximum turn rate in radians per second.

    static VISUALS = {
        fire: ["#B92324", "#FF5C19", "#FFBE32", "#FFF8C5"],
        sparks: ["#FF6724", "#FFCB47", "#FFF9CC"],
        shockwave: {
            color: "#FF722B",
            highlight: "#FFF6BA",
            opacity: 0.9
        }
    };

    constructor({
        id,
        ownerId,
        x,
        y,
        vector,
        baseStats,
        isCritical = false
    }){
        super({
            id,
            ownerId,
            x,
            y,
            width: 10,
            height: 34,
            shape: "rectangle",
            vector,
            baseStats,
            isCritical
        });

        this._remainingFuel = this.baseStats.fuel;
        this._target = null;
    }

    get isExpired(){ return this._remainingFuel <= 1e-8; }
    get fuelConsumption(){ return this.effectiveStats.fuelConsumption ?? 0; }
    get acceleration(){ return this.effectiveStats.acceleration ?? 0; }
    get terminalVelocity(){ return this.effectiveStats.terminalVelocity ?? 0; }
    get angularVelocity(){ return Math.max(0, this.effectiveStats.angularVelocity ?? Rocket.DEFAULT_ANGULAR_VELOCITY); }
    get remainingFuel(){ return this._remainingFuel; }
    get percentage(){ return this.baseStats.fuel > 0 ? this.remainingFuel/this.baseStats.fuel : 0; }
    get power(){ return this.effectiveStats.power; }

    get target(){ return this._target; }
    get visuals(){ return this.constructor.VISUALS; }

    get explosionMechanics(){
        const power = this.power;
        return {
            shockwaves: [
                { 
                    delay: 0, 
                    radius: this.effectiveStats.explosionRadius, 
                    power,
                    velocity: 400
                }
            ]
        }
    }

    updateTarget(entities){
        if(!this.canHit(this.target)){
            let minDsq = Infinity;
            this._target = null;
            for(const target of entities){
                if(!this.canHit(target)) continue;

                const dSq = (this.x - target.x)**2 + (this.y - target.y)**2;
                if(dSq < minDsq){
                    minDsq = dSq;
                    this._target = target;
                }
            }
        }
    }

    steer(seconds){
        if(!this.target) return Infinity;

        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const distance = Math.hypot(dx, dy);

        if(distance === 0) return 0;

        const [vx, vy] = this.vector;

        const currentAngle = Math.atan2(vy, vx);
        const targetAngle = Math.atan2(dy, dx);

        let angleDifference = targetAngle - currentAngle;

        // Find the shortest rotation.
        if(angleDifference > Math.PI)
            angleDifference -= 2 * Math.PI;

        if(angleDifference < -Math.PI)
            angleDifference += 2 * Math.PI;

        const maxRotation = this.angularVelocity * seconds;

        // The missile can directly face the target.
        if(Math.abs(angleDifference) <= maxRotation){
            this.vector = [dx / distance, dy / distance];
            return distance;
        }

        // Rotate toward the target.
        let newAngle = currentAngle;

        if(angleDifference > 0)
            newAngle += maxRotation;
        else
            newAngle -= maxRotation;

        this.vector = [Math.cos(newAngle), Math.sin(newAngle)];

        return Infinity;
    }

    update(dt, entities){
        super.update(dt);

        if(this.isExpired) return;

        // Calculate flight duration.
        const seconds = Math.min(dt/1000, this.remainingFuel/this.fuelConsumption);

        // Consume fuel.
        this._remainingFuel = Math.max(0, this.remainingFuel - this.fuelConsumption*seconds);

        // Accelerate the missile.
        const initialVelocity = this.effectiveStats.velocity;

        if(this.baseStats.velocity < this.terminalVelocity){
            const velocity = this.baseStats.velocity + this.acceleration*seconds;
            this.baseStats = {
                ...this.baseStats,
                velocity: Math.min(velocity, this.terminalVelocity)
            };
            this.applyEffects();
        }

        // Calculate traveled distance.
        const finalVelocity = this.effectiveStats.velocity;
        const averageVelocity = (initialVelocity + finalVelocity)/2;

        const distance = averageVelocity*seconds;

        // Find the target, steer and move.
        this.updateTarget(entities);

        const targetDistance = this.steer(seconds);

        this.move(Math.min(distance, targetDistance));
    }
}
