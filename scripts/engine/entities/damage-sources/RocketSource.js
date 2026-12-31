// scripts/engine/entities/damage-sources/RocketSource.js

// Écrit à la main par Baha Zlitni
class RocketSource extends DamageSource {
    constructor({
        id,
        parent,
        x = 0.5,
        y = 0,
        angle = 0,
        onHitEffects,
        baseStats = {},
    }){
        super({
            id,
            parent,
            x,
            y,
            angle,
            onHitEffects,

            baseStats: {
                power: 100,
                abilityHaste: 0,
                powerMultiplier: 1.25,
                abilityHasteMultiplier: 1,
                rocketManaConsumption: 40,
                rocketTerminalSpeed: 600,
                rocketomega: Rocket.DEFAULT_ANGULAR_SPEED,
                rocketFuelConsumption: 280,
                rocketAcceleration: 1200,
                rocketFuel: 600,
                rocketSize: 1,
                rocketExplosionRadius: 120,
                rocketCooldown: 2000,

                ...baseStats
            }
        })

        this._abilityHasteUponUsage = this.abilityHaste
        this._cooldownRemaining = 0
    }

    get power(){
        return Math.max(0, (this.parent.effectiveStats.power ?? 0)*this.effectiveStats.powerMultiplier) + this.effectiveStats.power
    }

    get abilityHaste(){
        return Math.max(0, (this.parent.effectiveStats.abilityHaste ?? 0)*this.effectiveStats.abilityHasteMultiplier) + this.effectiveStats.abilityHaste
    }

    get cooldown(){
        return Math.max(0, Game.abilityHasteMultiplier(this._abilityHasteUponUsage)*this.effectiveStats.rocketCooldown)
    }

    get cooldownRemaining(){ return this._cooldownRemaining  }

    get isReady(){
        return this.canAttack && this.cooldownRemaining <= 0
            && this.parent.mana >= this.effectiveStats.rocketManaConsumption
    }

    startCooldown(){
        this._abilityHasteUponUsage = this.abilityHaste
        this._cooldownRemaining = this.cooldown
    }

    updateActive(dt){
        super.updateActive(dt)
        this._cooldownRemaining = Math.max(0, this.cooldownRemaining - dt)
    }

    fire(spawn){
        if(!this.isReady) return

        const parent = this.parent
        const manaConsumption = this.effectiveStats.rocketManaConsumption

        const { x, y } = this.position
        const vector = this.vector

        // Les roquettes peuvent infliger des coups critiques même si elles utilisent la puissance magique !
        const criticalChance = clamp(0, parent.effectiveStats.criticalChance ?? 0, 1)
        const criticalDamage = parent.effectiveStats.criticalDamage ?? 2
        const critical = Math.random() < criticalChance

        const baseStats = {
            speed: 0,
            power: this.power*(critical ? criticalDamage : 1),
            size: this.effectiveStats.rocketSize,
            fuel: this.effectiveStats.rocketFuel,
            terminalSpeed: this.effectiveStats.rocketTerminalSpeed,
            omega: this.effectiveStats.rocketomega,
            fuelConsumption: this.effectiveStats.rocketFuelConsumption,
            acceleration: this.effectiveStats.rocketAcceleration,
            slowResistance: 0,
            magicPenetration: parent.effectiveStats.magicPenetration ?? 0,
            flatMagicPenetration: parent.effectiveStats.flatMagicPenetration ?? 0,
            explosionRadius: this.effectiveStats.rocketExplosionRadius,
            luck: this.luck
        }

        spawn({
            ownerId: parent.id,
            onHitEffects: this.onHitEffects,
            x,
            y,
            vector,
            baseStats,
            isCritical: critical,
        })

        this.parent.spendMana(manaConsumption)
        this.startCooldown()
    }
}
