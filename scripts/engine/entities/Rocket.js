class Rocket extends Projectile {
    static DEFAULT_ANGULAR_SPEED = 2*Math.PI // Maximum turn rate in radians per second.

    static VISUALS = {
        fire: ["#B92324", "#FF5C19", "#FFBE32", "#FFF8C5"],
        sparks: ["#FF6724", "#FFCB47", "#FFF9CC"],
        shockwave: {
            color: "#FF722B",
            highlight: "#FFF6BA",
            opacity: 0.9
        }
    }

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
        })

        this._remainingFuel = this.baseStats.fuel
        this._target = null

        this._emitters.push(new TrailEmitter({ source: this, x: 0.5, y: 1, propsGetter: () => this.mainTrailProps }))
    }

    get isExpired(){ return this._remainingFuel <= 1e-8 }
    get fuelConsumption(){ return this.effectiveStats.fuelConsumption ?? 0 }
    get acceleration(){ return this.effectiveStats.acceleration ?? 0 }
    get terminalSpeed(){ return this.effectiveStats.terminalSpeed ?? 0 }
    get angularSpeed(){ return Math.max(0, this.effectiveStats.angularSpeed ?? Rocket.DEFAULT_ANGULAR_SPEED) }
    get remainingFuel(){ return this._remainingFuel }
    get percentage(){ return this.baseStats.fuel > 0 ? this.remainingFuel/this.baseStats.fuel : 0 }
    get power(){ return this.effectiveStats.power }

    get target(){ return this._target }
    get visuals(){ return this.constructor.VISUALS }

    get isExplodable(){ return true }

    // Proposed by ChatGPT
    get explosionProps(){
        const fuel = this.percentage
        const speed = this.terminalSpeed > 0 ? clamp(0, this.speed/this.terminalSpeed, 1) : 0
        return {
            jets: { count: [4, 7], sigma: [0.05, 0.16], weight: [1, 3] },
            layers: [
                {
                    color: "smoke", count: 14, size: [4, 8],
                    speed: [60, 165], lifetime: [350, 620]
                },
                {
                    color: "fire", count: 26 + Math.round(26*fuel), size: [2, 6],
                    speed: [130, 340 + 130*fuel], lifetime: [180, 410],
                    jetProbability: 0.55, sizeExponent: 0.45, referenceSize: 3
                },
                {
                    color: this.isCritical ? "gold" : "amber", count: this.isCritical ? 48 : 28,
                    size: [1, 3], speed: [310, 520 + 190*speed], lifetime: [170, 360],
                    jetProbability: 0.85, speedExponent: 0.7
                }
            ]
        }
    }

    get explosionMechanics(){
        const power = this.power
        return {
            shockwaves: [
                { 
                    delay: 0, 
                    radius: this.effectiveStats.explosionRadius, 
                    power,
                    speed: 400
                }
            ]
        }
    }

    updateTarget(entities){
        if(!this.canHit(this.target)){
            let minDsq = Infinity
            this._target = null
            for(const target of entities){
                if(!this.canHit(target)) continue

                const dSq = (this.x - target.x)**2 + (this.y - target.y)**2
                if(dSq < minDsq){
                    minDsq = dSq
                    this._target = target
                }
            }
        }
    }

    steer(seconds){
        if(!this.target) return Infinity

        const dx = this.target.x - this.x
        const dy = this.target.y - this.y
        const d = Math.hypot(dx, dy)

        if(d === 0) return 0

        const [vx, vy] = this.vector

        const currentAngle = Math.atan2(vy, vx)
        const targetAngle = Math.atan2(dy, dx)

        let angleDifference = targetAngle - currentAngle

        // Find the shortest rotation.
        if(angleDifference > Math.PI) angleDifference -= 2 * Math.PI
        if(angleDifference < -Math.PI) angleDifference += 2 * Math.PI

        const maxRotation = this.angularSpeed * seconds

        // The missile can directly face the target.
        if(Math.abs(angleDifference) <= maxRotation){
            this.vector = [dx/d, dy/d]
            return d
        }

        // Rotate toward the target.
        let newAngle = currentAngle

        if(angleDifference > 0) newAngle += maxRotation
        else newAngle -= maxRotation

        this.vector = [Math.cos(newAngle), Math.sin(newAngle)]

        return Infinity
    }

    update(dt, entities){
        super.update(dt)

        if(this.isExpired) return

        // Calculate flight duration.
        const seconds = Math.min(dt/1000, this.remainingFuel/this.fuelConsumption)

        // Consume fuel.
        this._remainingFuel = Math.max(0, this.remainingFuel - this.fuelConsumption*seconds)

        // Accelerate the missile.
        const initialSpeed = this.speed

        if(this.baseStats.speed < this.terminalSpeed){
            const speed = this.baseStats.speed + this.acceleration*seconds
            this.baseStats = {
                ...this.baseStats,
                speed: Math.min(speed, this.terminalSpeed)
            }
        }

        // Calculate traveled distance.
        const finalSpeed = this.speed
        const averageSpeed = (initialSpeed + finalSpeed)/2

        const distance = averageSpeed*seconds

        // Find the target, steer and move.
        this.updateTarget(entities)

        const targetDistance = this.steer(seconds)

        this.move(Math.min(distance, targetDistance))
    }

    // Proposed by ChatGPT
    get mainTrailProps(){
        const speed = this.terminalSpeed > 0 ? clamp(0, this.speed/this.terminalSpeed, 1) : 0
        const ignition = Math.exp(-10*this.age/1000)
        const fuel = clamp(0, this.percentage/0.15, 1)
        return {
            frequency: this.isRemoved || this.isExpired ? 0 : fuel*(60 + 70*speed),
            spread: (10 + 45*ignition)*Math.PI/180,
            exhaustSpeed: [150 + 65*speed, 250 + 150*speed],
            lifetime: [135 + 35*speed, 205 + 75*speed],
            size: TrailEmitter.size(1, 3, this.size),
            color: "fire"
        }
    }
}
