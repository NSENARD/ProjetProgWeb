// scripts/engine/entities/Rocket.js

// Écrit à la main par Baha Zlitni et Senard Noé (Assisté par l'IA)
class Rocket extends Projectile {
    static DEFAULT_ANGULAR_SPEED = 2*Math.PI

    constructor({
        id,
        ownerId,
        x,
        y,
        vector,
        baseStats,
        onHitEffects,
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
            onHitEffects,
            isCritical,
            spriteSrc: "rockets/rocket"
        })

        this._remainingFuel = this.baseStats.fuel
        this._target = null

        this._emitters.push(new TrailEmitter({ source: this, x: 0.5, y: 1, propsGetter: () => this.mainTrailProps }))
    }

    get isExpired(){ return this._remainingFuel <= 1e-8 }
    get fuelConsumption(){ return this.effectiveStats.fuelConsumption ?? 0 }
    get acceleration(){ return this.effectiveStats.acceleration ?? 0 }
    get terminalSpeed(){ return this.effectiveStats.terminalSpeed ?? 0 }
    get omega(){ return Math.max(0, this.effectiveStats.omega ?? Rocket.DEFAULT_ANGULAR_SPEED) }
    get remainingFuel(){ return this._remainingFuel }
    get percentage(){ return this.baseStats.fuel > 0 ? this.remainingFuel/this.baseStats.fuel : 0 }
    get power(){ return this.effectiveStats.power }

    get target(){ return this._target }

    // Valeurs ajustées par ChatGPT
    get emission(){
        const fuel = this.percentage
        const speed = this.terminalSpeed > 0 ? clamp(0, this.speed/this.terminalSpeed, 1) : 0
        return [
            {
                jet: { count: [0, 0], sigma: [0, 0] },
                color: "smoke",
                count: [11, 17],
                size: [4, 8],
                speed: [60, 165],
                lifetime: [350, 620]
            },
            {
                jet: { count: [6, 9], sigma: [0.12, 0.24] },
                color: "fire",
                count: [Math.round(21*(1 + fuel)), Math.round(31*(1 + fuel))],
                size: [2, 6],
                speed: [130, 340 + 130*fuel],
                lifetime: [180, 410],
            },
            {
                jet: { count: [5, 8], sigma: [0.035, 0.085] },
                color: this.isCritical ? "gold" : "amber",
                count: this.isCritical ? [40, 56] : [23, 33],
                size: [1, 3],
                speed: [310, 520 + 190*speed],
                lifetime: [170, 360],
            }
        ]
    }

    get onDestructionConfig(){
        return {
            explosion: {
                shockwaves: [
                    {
                        delay: 0,
                        radius: this.effectiveStats.explosionRadius, 
                        power: 0.3*this.power,
                        visuals: {
                            color: ParticlePalette.fire[1],
                            highlight: ParticlePalette.fire[2], 
                            thickness: 2,
                            opacity: 1
                        },
                        onHitEffects: [...this.onHitEffects]
                    },
                ],
                emission: this.emission
            }
        }
    }

    // Sélectionner la cible la plus proche pour le guidage.
    // Écrit à la main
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

    /// Écrit à la main par Baha Zlitni (Assisté par l'IA)
    steer(dt){
        if(!this.target) return Infinity

        const dx = this.target.x - this.x
        const dy = this.target.y - this.y
        const d = Math.hypot(dx, dy)

        if(d === 0) return 0

        const [vx, vy] = this.vector

        const alpha = Math.atan2(vy, vx)
        const theta = Math.atan2(dy, dx)

        let dAngle = theta - alpha

        // Déterminer le sens de rotation qui minimise l'angle à parcourir.
        if(dAngle > Math.PI) dAngle -= 2*Math.PI
        else if(dAngle < -Math.PI) dAngle += 2*Math.PI

        const dAngleMax = this.omega*dt

        // Pivoter vers la cible.
        const delta = clamp(-dAngleMax, dAngle, dAngleMax)
        const alphaPrime = alpha + delta
        this.vector = [Math.cos(alphaPrime), Math.sin(alphaPrime)]

        return Infinity
    }

    // Écrit à la main par Baha Zlitni (Assisté par l'IA)
    update(dt, entities){
        super.update(dt)

        if(this.isExpired) return

        // Calculer la durée du vol.
        const seconds = Math.min(dt/1000, this.remainingFuel/this.fuelConsumption)

        // Consommer le carburant.
        this._remainingFuel = Math.max(0, this.remainingFuel - this.fuelConsumption*seconds)

        // Accélérer la roquette.
        const initialSpeed = this.speed
        if(this.baseStats.speed < this.terminalSpeed){
            const speed = this.baseStats.speed + this.acceleration*seconds
            this.baseStats = {
                ...this.baseStats,
                speed: Math.min(speed, this.terminalSpeed)
            }
        }
        const finalSpeed = this.speed

        // Calculer la distance parcourue.
        const averageSpeed = (initialSpeed + finalSpeed)/2
        const distance = averageSpeed*seconds

        // Repérer la cible, orienter la roquette et la déplacer.
        this.updateTarget(entities)

        const targetDistance = this.steer(seconds)

        this.move(Math.min(distance, targetDistance))
    }

    // Écrit à la main par Baha Zlitni (Valeurs ajustées par ChatGPT)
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
