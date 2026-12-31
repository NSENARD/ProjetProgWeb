// scripts/engine/effects/OnHitEffect.js

// Écrit à la main par Baha Zlitni
class OnHitEffect {

    static burn({
        tier = 1,
        duration,
        burnDuration,
        dps,
        damageType,
        interval
    }){
        const burn = Effect.burning(dps, damageType, burnDuration, interval, tier)
        burn.id = `burning-${damageType}`
        return new OnHitEffect(duration, burn)
    }

    constructor(duration, effect){
        this._effect = effect
        this._duration = duration
        this._ttl = duration
    }

    get id(){ return this._effect.id }
    get ttl(){ return this._ttl }
    get duration(){ return this._duration }
    get effect(){ return new Effect(this._effect) }

    get progress(){
        if (this._ttl === Infinity) return 1
        return this._duration > 0 ? clamp(0, this.ttl/this.duration, 1) : 0
    }

    get isExpired(){ return this._ttl <= 0 }

    hasTag(tag){ return this._effect.tags.includes(tag) }

    reset(){
        this._ttl = this._duration
    }

    update(dt){
        if(this.isExpired) return
        this._ttl -= Math.min(this._ttl, dt)
    }
}
