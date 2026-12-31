// scripts/engine/combat-resources/CombatResource.js

// Écrit à la main par Baha Zlitni
class CombatResource {
    constructor(amount, capacityGetter = () => 0, regenGetter = () => 0){
        this._regenGetter = regenGetter
        this._capacityGetter = capacityGetter
        this._amount = clamp(0, amount, this.capacity)
    }

    get capacity(){ return this._capacityGetter() }
    get amount(){ return this._amount }
    get regen(){ return this._regenGetter() }
    get missingAmount(){ return this.capacity - this.amount }

    set amount(amount){
        this._amount = clamp(0, amount, this.capacity)
    }

    get percentage(){
        const capacity = this.capacity
        return capacity > 0 ? this.amount/capacity : 0
    }

    get isFull(){ return this.amount >= this.capacity }
    get isEmpty(){ return this.amount <= 0 }

    gain(amount){
        const actualGainedAmount = Math.min(this.capacity - this.amount, Math.max(0, amount))
        this.amount += actualGainedAmount
        return actualGainedAmount
    }

    consume(amount){
        const actualConsumedAmount = Math.min(this.amount, Math.max(0, amount))
        this.amount -= actualConsumedAmount
        return actualConsumedAmount
    }

    update(dt){
        // Le setter borne aussi les pertes de mana et les baisses de capacité.
        this.amount += this.regen*dt/1000
    }
}
