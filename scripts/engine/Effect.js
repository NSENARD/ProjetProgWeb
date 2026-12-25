// Handmade
class Effect {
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
        IMMUNE_TO_CROWD_CONTROL: "immune-to-crowd-control",
        BURNING: "burning",
        SLOWED: "slowed",
    })
    static CATEGORIES = Object.freeze({ BUFF: "buff", DEBUFF: "debuff", NEUTRAL: "neutral" })
    static FAMILIES = Object.freeze({
        CROWD_CONTROL: "crowd-control", IMMUNITY: "immunity", MODIFIER: "modifier",
        BURN: "burn", GHOST: "ghost", SUPPRESSION: "suppression"
    })
    static CC_TAGS = Object.freeze([
        this.TAGS.DISARMED, this.TAGS.STUNNED, this.TAGS.ROOTED,
        this.TAGS.SILENCED, this.TAGS.SLOWED
    ])

    static ghosted(duration = 1000) {
        return new Effect({
            id: "ghosted", duration, category: this.CATEGORIES.BUFF,
            family: this.FAMILIES.GHOST, tags: [this.TAGS.GHOSTED]
        })
    }

    static rooted(duration = 2000) {
        return new Effect({
            id: "rooted", duration, category: this.CATEGORIES.DEBUFF,
            family: this.FAMILIES.CROWD_CONTROL, tags: [this.TAGS.ROOTED]
        })
    }

    static stunned(duration = 2000) {
        return new Effect({
            id: "stunned", duration, category: this.CATEGORIES.DEBUFF,
            family: this.FAMILIES.CROWD_CONTROL, tags: [this.TAGS.STUNNED]
        })
    }

    static slowed(amount, duration = 2000) {
        return new Effect({
            id: "slowed", duration, category: this.CATEGORIES.DEBUFF,
            family: this.FAMILIES.CROWD_CONTROL, tags: [this.TAGS.SLOWED],
            modifiers: { speed: { multiply: 1 - clamp(0, amount, 1), tag: this.TAGS.SLOWED } }
        })
    }

    static burning(source, dps, duration = 3000) {
        return new Effect({
            id: "burning", duration, category: this.CATEGORIES.DEBUFF,
            family: this.FAMILIES.BURN, tags: [this.TAGS.BURNING],
            damageOverTime: { source, damage: dps, type: "true", interval: 1000 }
        })
    }

    static berserk(duration = 5000) {
        return new Effect({
            id: "berserk", duration, category: this.CATEGORIES.BUFF,
            tags: [this.TAGS.BERSERK],
            modifiers: {
                attackSpeed: { percent: 0.5 },
                damage: { percent: 0.25 },
                speed: { percent: 0.2 }
            }
        })
    }

    constructor({ id, category, family, duration, tags = [], modifiers = {}, damageOverTime = null }){
        this._id = id
        this._category = category
        this._family = family
        this._duration = duration
        this.reset()
        this._tags = tags
        this._modifiers = modifiers
        this._damageOverTime = damageOverTime
    }

    get id(){ return this._id }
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
    set duration(duration){
        this._duration = duration
        this.reset()
    }

    consumeDamageTicks(dt){
        const { interval } = this.damageOverTime
        this._damageElapsed += Math.min(dt, this.ttl)
        const ticks = Math.floor(this._damageElapsed/interval)
        this._damageElapsed = Math.max(0, this._damageElapsed - ticks*interval)
        return ticks
    }

    update(dt){
        if(this.isExpired) return
        this._ttl -= Math.min(this._ttl, dt)
    }
}
