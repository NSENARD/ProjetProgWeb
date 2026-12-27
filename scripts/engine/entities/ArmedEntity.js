// scripts/engine/entities/ArmedEntity.js

// Écrit à la main par Baha Zlitni
class ArmedEntity extends DamageableEntity {
    constructor(config) {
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
    spendMana(amount){ return this._mana.consume(amount) }
    restoreMana(amount){ return this._mana.gain(amount) }

    // Gestion des sources de dégâts.
    addDamageSource(source){ this._damageSources.set(source.id, source) }
    removeDamageSource(id){ return this._damageSources.delete(id) }

    damageSource(id){ return this._damageSources.get(id) }
    get damageSources(){ return this._damageSources.values() }

    // Prédicats.
    get canAttack(){ return !this.isStunned && !this.isSuppressed && !this.isDisarmed }
    get canCast(){ return !this.isStunned && !this.isSilenced && !this.isSuppressed }

    // Mise à jour.
    update(dt) {
        if(!this.isAlive) return
        super.update(dt)
        for (const source of this.damageSources)
            source.update(dt)
        this._mana.update(dt)
    }
}