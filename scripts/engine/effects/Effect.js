// scripts/engine/effects/Effect.js

// Écrit à la main par Baha Zlitni
class Effect {
    static ROMAN = ["I", "II", "III", "IV", "V"]
    static COLORS = ["#D5D9E0", "#54B8FF", "#FF6262", "#C77DFF", "#FFD447"]

    static TAGS = Object.freeze({
        INVULNERABLE: "invulnerable",
        GHOSTED: "ghosted",
        DISARMED: "disarmed",
        STUNNED: "stunned",
        ROOTED: "rooted",
        SILENCED: "silenced",
        SUPPRESSED: "suppressed",
        IMMUNE_TO_MAGIC_DAMAGE: "immune-to-magic-damage",
        IMMUNE_TO_PHYSICAL_DAMAGE: "immune-to-physical-damage",
        IMMUNE_TO_BURN_DAMAGE: "immune-to-burn-damage",
        IMMUNE_TO_CROWD_CONTROL: "immune-to-crowd-control",
        BURNING: "burning",
        SLOWED: "slowed",
    })
    static CATEGORIES = Object.freeze({ BUFF: "buff", NERF: "nerf", NEUTRAL: "neutral" })
    static FAMILIES = Object.freeze({
        CROWD_CONTROL: "crowd-control", IMMUNITY: "immunity", MODIFIER: "modifier",
        BURN: "burn", GHOST: "ghost", SUPPRESSION: "suppression"
    })
    static CC_TAGS = Object.freeze([
        this.TAGS.DISARMED, this.TAGS.STUNNED, this.TAGS.ROOTED,
        this.TAGS.SILENCED, this.TAGS.SLOWED
    ])

    static MIN_TIER = 1
    static MAX_TIER = 5

    static tier(value = 1){
        return clamp(Effect.MIN_TIER, Math.floor(value), Effect.MAX_TIER)
    }

    // Les impacts conservent leurs durées et dégâts de base au premier palier.
    static ghosted(duration = 1000, tier = 1){
        return {
            id: "ghosted", tier, duration: duration*(1 + 0.25*(tier - 1)),
            category: this.CATEGORIES.BUFF, family: this.FAMILIES.GHOST,
            tags: [this.TAGS.GHOSTED]
        }
    }

    static rooted(duration = 2000, tier = 1){
        return {
            id: "rooted", tier, duration: duration*(1 + 0.1*(tier - 1)),
            category: this.CATEGORIES.NERF, family: this.FAMILIES.CROWD_CONTROL,
            tags: [this.TAGS.ROOTED]
        }
    }

    static stunned(duration = 2000, tier = 1){
        return {
            id: "stunned", tier, duration: duration*(1 + 0.05*(tier - 1)),
            category: this.CATEGORIES.NERF, family: this.FAMILIES.CROWD_CONTROL,
            tags: [this.TAGS.STUNNED]
        }
    }

    static slowed(amount, duration = 2000, tier = 1){
        const slow = clamp(0, amount*(1 + 0.1*(tier - 1)), 1)
        return {
            id: "slowed", tier, duration, category: this.CATEGORIES.NERF,
            family: this.FAMILIES.CROWD_CONTROL, tags: [this.TAGS.SLOWED],
            modifiers: { speed: { multiply: 1 - slow, tag: this.TAGS.SLOWED } }
        }
    }

    static burning(dps, damageType, duration = 3000, interval = 1000, tier = 1){
        return {
            id: "burning", tier, duration, category: this.CATEGORIES.NERF,
            family: this.FAMILIES.BURN, tags: [this.TAGS.BURNING],
            damageOverTime: { damage: dps*(1 + 0.15*(tier - 1)), type: damageType, interval }
        }
    }

    constructor({ id, tier, category, family, duration, tags = [], modifiers = {}, damageOverTime = null }){
        this._tier = Effect.tier(tier)
        this._id = id
        this._category = category
        this._family = family
        this._duration = duration
        this.reset()
        this._tags = tags
        this._modifiers = modifiers
        this._damageOverTime = damageOverTime && { ...damageOverTime }
    }

    get id(){ return this._id }
    get tier(){ return this._tier }
    get roman(){ return Effect.ROMAN[this.tier - 1] }
    get color(){ return Effect.COLORS[this.tier - 1] }
    get category(){ return this._category }
    get family(){ return this._family }
    get ttl(){ return this._ttl }
    get duration(){ return this._duration }
    get tags(){ return this._tags }
    get modifiers(){ return this._modifiers }
    get damageOverTime(){ return this._damageOverTime }
    get progress(){
        if (this.ttl === Infinity) return 1
        return this.duration > 0 ? clamp(0, this.ttl/this.duration, 1) : 0
    }

    get isExpired(){ return this._ttl <= 0 }
    get isCleansable(){
        const { FAMILIES, TAGS, CC_TAGS } = Effect
        if(this.family === FAMILIES.SUPPRESSION || this.family === FAMILIES.BURN) return false
        if(this.hasTag(TAGS.SUPPRESSED) || this.hasTag(TAGS.SLOWED) || this.hasTag(TAGS.BURNING)) return false
        return this.family === FAMILIES.CROWD_CONTROL || this.tags.some(tag => CC_TAGS.includes(tag))
    }
    hasTag(tag){ return this._tags.includes(tag) }

    reset(){
        this._ttl = this._duration
        this._damageElapsed = 0
    }

    refresh(){ this._ttl = this._duration }
    set duration(duration){
        this._duration = duration
        this.reset()
    }

    consumeDamageTicks(dt){
        const { interval } = this.damageOverTime
        this._damageElapsed += Math.min(dt, this.ttl)
        const ticks = Math.floor((this._damageElapsed + 1e-8)/interval)
        this._damageElapsed = Math.max(0, this._damageElapsed - ticks*interval)
        return ticks
    }

    update(dt){
        if(this.isExpired) return
        this._ttl -= Math.min(this._ttl, dt)
        if(this._ttl < 1e-8) this._ttl = 0
    }
}
