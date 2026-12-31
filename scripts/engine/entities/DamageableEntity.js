// scripts/engine/entities/DamageableEntity.js

// Écrit à la main par Senard Noé, relu par Baha Zlitni
class DamageableEntity extends Entity {
    constructor(config){
        super(config)
        this._hp = new CombatResource(
            this.effectiveStats.maxHp ?? 0,
            () => this.effectiveStats.maxHp ?? 0,
            () => this.effectiveStats.hpRegen ?? 0
        )
    }

    get hp(){ return this._hp.amount }
    get hpPercentage(){ return this._hp.percentage }

    receiveDamage(amount){ return this.isActive ? this._hp.consume(amount) : 0 }
    heal(amount){ return this.isActive ? this._hp.gain(amount) : 0 }

    // Prédicats.
    get isAlive(){ return !this._hp.isEmpty }
    get isActive(){ return super.isActive && this.isAlive }
    get isImmuneToPhysicalDamage(){ return this.hasEffectTag(Effect.TAGS.IMMUNE_TO_PHYSICAL_DAMAGE) }
    get isImmuneToMagicDamage(){ return this.hasEffectTag(Effect.TAGS.IMMUNE_TO_MAGIC_DAMAGE) }
    canTakeDamage(type){
        if(!this.isActive || this.isInvulnerable) return false
        switch(type){
            case "true": return true
            case "magic": return !this.isImmuneToMagicDamage
            case "physical": return !this.isImmuneToPhysicalDamage
            default: return false
        }
    }

    get hpState(){
        const hpPercentage = this._hp.percentage
        if (hpPercentage > 0.9) return "full-health"
        else if (hpPercentage > 0.75) return "slightly-damaged"
        else if (hpPercentage > 0.25) return "damaged"
        else return "highly-damaged"
    }

    // Mise à jour.
    updateActive(dt){
        super.updateActive(dt)
        this._hp.update(dt)
    }
}
