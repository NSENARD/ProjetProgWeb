// scripts/engine/entities/ArmedEntity.js

// Écrit à la main par Baha Zlitni
class ArmedEntity extends DamageableEntity {
    constructor(config){
        super(config)
        this._damageSources = new Map()

        this._mana = new CombatResource(
            this.effectiveStats.maxMana ?? 0,
            () => this.effectiveStats.maxMana ?? 0,
            () => this.effectiveStats.manaRegen ?? 0
        )
    }

    // Gestion du mana.
    get mana(){ return this._mana.amount }
    get manaPercentage(){ return this._mana.percentage }
    spendMana(amount){ return this.isActive ? this._mana.consume(amount) : 0 }
    restoreMana(amount){ return this.isActive ? this._mana.gain(amount) : 0 }

    // Gestion des sources de dégâts.
    addDamageSource(source){ this._damageSources.set(source.id, source) }
    removeDamageSource(id){
        this.damageSource(id)?.remove()
        return this._damageSources.delete(id)
    }

    damageSource(id){ return this._damageSources.get(id) }
    get damageSources(){ return this._damageSources.values() }

    // Prédicats.
    get canAttack(){ return this.isActive && !this.isStunned && !this.isSuppressed && !this.isDisarmed }
    get canCast(){ return this.isActive && !this.isStunned && !this.isSilenced && !this.isSuppressed }

    canCastAbility(ability){
        if(!this.isActive || this.isSuppressed) return false
        return ability.castWhileControlled || (!this.isStunned && !this.isSilenced)
    }

    // Mise à jour.
    updateActive(dt){
        super.updateActive(dt)
        for (const source of this.damageSources){
            if(source.isActive) source.update(dt)
            else this.removeDamageSource(source.id)
        }
        this._mana.update(dt)
    }
}
