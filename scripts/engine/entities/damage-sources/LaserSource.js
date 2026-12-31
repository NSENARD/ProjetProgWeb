// scripts/engine/entities/damage-sources/LaserSource.js

// Écrit à la main par Baha Zlitni avec l'aide de l'IA pour le rendu
class LaserSource extends DamageSource {
    static EXHAUSTION_THRESHOLD_FLAT = 20
    static MIN_LAMBDA = 450
    static MAX_LAMBDA = 700

    static MIN_WIDTH = 3
    static MAX_WIDTH = 15
    static BALANCING_WIDTH_SCALE = 0.5

    static ALPHA = 100

    static luminosity(power){
        return sig(power/LaserSource.ALPHA)
    }

    static rgb(lambda){

        const RGB = [0, 0, 0]
        const A = [90, 80, 60]
        const S = [680, 580, 480]

        for(let i = 0; i < 3; i++){
            const Si = S[i]
            const Ai = A[i]
            const x = (lambda - Si)/Ai * Math.PI/Math.sqrt(3)
            const s = sig(x)

            RGB[i] = 4*s*(1 - s)
        }

        return RGB
    }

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
        })

        this._beamLength = Infinity
        this._isExhausted = false
        this._isActivated = false
    }

    get beamLength(){ return this._beamLength }
    get isExhausted(){ return this._isExhausted }
    get isActivated(){ return this._isActivated && !this._isExhausted && this.canAttack }
    get power(){
        const parentPower = this.parent.effectiveStats.power ?? 0
        const localPower = this.effectiveStats.power ?? 0
        const multiplier = this.effectiveStats.powerMultiplier ?? 0
        return parentPower*multiplier + localPower
    }
    get lambda(){ return clamp(LaserSource.MIN_LAMBDA, this.effectiveStats.lambda, LaserSource.MAX_LAMBDA) }
    get dps(){ return this.power*LaserSource.MAX_LAMBDA/this.lambda }
    get ray(){ return { x: this.x, y: this.y, vector: this.vector } }
    get exhaustionThreshold(){
        return Math.min(
            LaserSource.EXHAUSTION_THRESHOLD_FLAT,
            0.1*(this.parent.effectiveStats.maxMana ?? 0)
        )
    }

    // Reward for destroying objects with lasers :)
    get luck(){ return 20 + this.parent.luck }


    activate(){ this._isActivated = true }
    disactivate(){ this._isActivated = false }

    exhaust(){
        if(this._isExhausted) return
        this._isExhausted = true
        this.emit("exhausted")
    }

    fire(dt, entities, applyDamage){
        if(!this.isActivated || this.dps === 0) return
        if(this.parent.mana === 0) return this.exhaust()

        const manaConsumption = this.effectiveStats.manaConsumption
        const manaSpent = Math.min(manaConsumption*dt/1000, this.parent.mana ?? 0)
        if(manaSpent === 0) return

        const activeDt = manaSpent/manaConsumption

        this._beamLength = Infinity
        let target = null
        const ray = this.ray
        for(const entity of entities){
            // Cibler uniquement les entités susceptibles de subir des dégâts.
            if(!(entity instanceof DamageableEntity) || !entity.isActive) continue

            // Ignorer l'entité parente.
            if(entity === this.parent) 
                continue

            // Ignorer les objets alliés.
            if(entity.parent === this.parent || entity.ownerId === this.parent.id)
                continue

            const d = intersectRayShape(ray, entity.hitbox)
            if(d !== null && d < this._beamLength){
                this._beamLength = d
                target = entity
            }
        }

        if(target)
            applyDamage(this, target, this.dps*activeDt, "magic")

        this.parent.spendMana(manaSpent)
        if(this.parent.mana === 0) this.exhaust()
    }

    updateActive(dt){
        super.updateActive(dt)
        if(this._isExhausted && this.parent.mana >= this.exhaustionThreshold)
            this._isExhausted = false
    }

    // Écrit à la main par Baha Zlitni
    render(ctx){
        if(!this.isActivated) return

        const { x, y, vector } = this.ray
        const [vx, vy] = vector

        if(vx === 0 && vy === 0) return

        const power = this.power
        const lambda = this.lambda
        const angle = Math.atan2(vy, vx)

        // Calculer la largeur du faisceau à l'écran en fonction de la puissance.
        const width = Math.min(
            LaserSource.MAX_WIDTH,
            LaserSource.MIN_WIDTH + LaserSource.BALANCING_WIDTH_SCALE*Math.floor(Math.sqrt(power))
        )

        // Prolonger les faisceaux de portée infinie au-delà du canevas.
        const beamLength = Number.isFinite(this.beamLength)
            ? this.beamLength
            : Game.INFNITE_LENGTH

        // Calculer la luminosité
        const L = LaserSource.luminosity(power)

        // Calculer le RGB
        const RGB = LaserSource.rgb(lambda)

        ctx.save()

        ctx.translate(Math.round(x), Math.round(y))
        ctx.rotate(angle)

        const RGB_B = lum(RGB, L)
        const RGB_C = lum(RGB_B, 0.25)
        const RGB_A = [255, 255, 255]

        const bodyWidth = Math.max(1, width - 2)
        const coreWidth = Math.max(1, Math.floor(width*0.3))

        // Contour sombre
        ctx.fillStyle = `rgb(${RGB_C[0]}, ${RGB_C[1]}, ${RGB_C[2]})`
        ctx.fillRect(0, -width/2, beamLength, width)

        // Corps du faisceau aux couleurs saturées
        ctx.fillStyle = `rgb(${RGB_B[0]}, ${RGB_B[1]}, ${RGB_B[2]})`
        ctx.fillRect(0, -bodyWidth/2, beamLength, bodyWidth)

        // Coeur lumineux
        ctx.fillStyle = `rgb(${RGB_A[0]}, ${RGB_A[1]}, ${RGB_A[2]})`
        ctx.fillRect(0, -coreWidth/2, beamLength, coreWidth)

        ctx.restore()
    }
}
