// scripts/engine/systems/DropSystem.js

// Écrit à la main par Senard Noé, relu/modifié par Baha Zlitni. Valeurs ajustées par Baha + l'IA.
class DropSystem {
    static LUCK_SENTINEL = 100
    static REFERENCE_TIER_PROBABILITIES = [0.5, 0.25, 0.15, 0.075, 0.025] // luck = 0
    static EFFECT_GENERATOR = {
        [Effect.CATEGORIES.BUFF]: [
            DropSystem.berserk, 
            DropSystem.arcaneSurge, 
            DropSystem.multishot, 
            DropSystem.overclock,
            DropSystem.unstoppable,
            DropSystem.invulnerability,
            DropSystem.fortuned
        ],
        [Effect.CATEGORIES.NERF]: [
            DropSystem.fragile,
            DropSystem.heavyGravity,
            DropSystem.manaLeak,
            DropSystem.disarmed,
            DropSystem.suppressed,
            DropSystem.misfortuned
        ]
    }

    static tierP(luck){
        const L = Math.abs(luck)/DropSystem.LUCK_SENTINEL
        const P = [...DropSystem.REFERENCE_TIER_PROBABILITIES]
        const n = P.length

        const decay = Math.exp(-L)
        let W = 1
        let S = 0

        for(let i = n - 1; i >= 0; i--){
            P[i] *= W
            S += P[i]
            W *= decay
        }

        for(let i = 0; i < n; i++) P[i] /= S

        return P
    }

    static randomCategory(luck){
        return Math.random() < sig(luck/DropSystem.LUCK_SENTINEL) ? Effect.CATEGORIES.BUFF : Effect.CATEGORIES.NERF
    }

    static randomTier(luck){
        const P = DropSystem.tierP(luck)
        const n = DropSystem.REFERENCE_TIER_PROBABILITIES.length
        const r = Math.random()
        let x = 0
        for(let i = 0; i < n - 1; i++){
            x += P[i]
            if(r < x) return i+1
        }
        return n
    }

    static randomEffect(category, tier){
        return Uitem(DropSystem.EFFECT_GENERATOR[category])(tier)
    }

    // BUFFS
    static berserk(tier){
        return {
            id: "berserk", tier, duration: 10000 + 2000*tier,
            category: Effect.CATEGORIES.BUFF, family: Effect.FAMILIES.MODIFIER,
            modifiers: {
                attackSpeed: { percent: 0.10*tier },
                damage: { add: 4*tier, percent: 0.04*tier },
                speed: { percent: 0.03*tier },
                tenacity: { add: 0.04*tier }
            }
        }
    }

    static arcaneSurge(tier){
        return {
            id: "arcane-surge", tier, duration: 10000 + 2000*tier,
            category: Effect.CATEGORIES.BUFF, family: Effect.FAMILIES.MODIFIER,
            modifiers: {
                power: { add: 10*tier, percent: 0.08*tier },
                abilityHaste: { add: 6*tier },
                manaRegen: { percent: 0.20*tier },
                maxMana: { percent: 0.05*tier }
            }
        }
    }

    static multishot(tier){
        const pairs = tier < 4 ? 1 : 2
        return {
            id: "multishot", tier, duration: 8000 + 2000*tier,
            category: Effect.CATEGORIES.BUFF, family: Effect.FAMILIES.MODIFIER,
            modifiers: {
                bulletCount: { add: 2*pairs },
                attackSpeed: { percent: 0.03*tier },
                damage: { multiply: 0.80 + 0.05*tier - 0.20*pairs }
            }
        }
    }

    static overclock(tier){
        return {
            id: "overclock", tier, duration: 10000 + 2000*tier,
            category: Effect.CATEGORIES.BUFF, family: Effect.FAMILIES.MODIFIER,
            modifiers: {
                criticalChance: { add: 0.07*tier },
                abilityHaste: { add: 8*tier },
                bulletSpeed: { percent: 0.10*tier },
                bulletRange: { add: 40*tier }
            }
        }
    }

    static unstoppable(tier){
        return {
            id: "unstoppable", tier, duration: 7000 + 1000*tier,
            category: Effect.CATEGORIES.BUFF, family: Effect.FAMILIES.IMMUNITY,
            tags: [Effect.TAGS.IMMUNE_TO_CROWD_CONTROL],
            modifiers: { speed: { percent: 0.04*tier } }
        }
    }

    static invulnerability(tier){
        return {
            id: "invulnerability", tier, duration: 3000 + 1000*tier,
            category: Effect.CATEGORIES.BUFF, family: Effect.FAMILIES.IMMUNITY,
            tags: [Effect.TAGS.INVULNERABLE]
        }
    }

    static fortuned(tier){
        return {
            id: "fortuned", tier, duration: 7500 + 2500*tier,
            category: Effect.CATEGORIES.BUFF, family: Effect.FAMILIES.MODIFIER,
            tags: [], modifiers: { luck: { add: 20*tier } }
        }
    }

    // NERFS
    static fragile(tier){
        return {
            id: "fragile", tier, duration: 7000 + 1000*tier,
            category: Effect.CATEGORIES.NERF, family: Effect.FAMILIES.MODIFIER,
            modifiers: { 
                damageReduction: { add: -0.06*tier }, 
                armor: { add: -5*tier, percent: -0.1*tier }, 
                magicResist: { add: -5*tier, percent: -0.1*tier } 
            }
        }
    }

    static heavyGravity(tier){
        return {
            id: "heavy-gravity", tier, duration: 4000 + 1000*tier,
            category: Effect.CATEGORIES.NERF, family: Effect.FAMILIES.CROWD_CONTROL,
            tags: [Effect.TAGS.SLOWED],
            modifiers: {
                speed: { multiply: 1 - 0.08*tier },
                size: { percent: 0.04*tier }
            }
        }
    }

    static manaLeak(tier){
        return {
            id: "mana-leak", tier, duration: 6000 + 1000*tier,
            category: Effect.CATEGORIES.NERF, family: Effect.FAMILIES.MODIFIER,
            // Inverser la régénération. Arcane Surge peut compenser la fuite.
            modifiers: { manaRegen: { percent: -1 - 0.20*tier } }
        }
    }

    static disarmed(tier){
        return {
            id: "disarmed", tier, duration: 1500 + 500*tier,
            category: Effect.CATEGORIES.NERF, family: Effect.FAMILIES.CROWD_CONTROL,
            tags: [Effect.TAGS.DISARMED]
        }
    }

    static suppressed(tier){
        return {
            id: "suppressed", tier, duration: 1750 + 250*tier,
            category: Effect.CATEGORIES.NERF, family: Effect.FAMILIES.SUPPRESSION,
            tags: [Effect.TAGS.SUPPRESSED]
        }
    }

    static misfortuned(tier){
        return {
            id: "misfortuned", tier, duration: 7500 + 2500*tier,
            category: Effect.CATEGORIES.NERF, family: Effect.FAMILIES.MODIFIER,
            tags: [], modifiers: { luck: { add: -20*tier } }
        }
    }

    constructor(game){
        this._items = []
        this._game = game
    }

    drop(source, luck){
        if(!source.drop(luck)) return
        const item = new DropItem({ 
            id: this._game.allocateId(), 
            x: source.x, 
            y: source.y,
            vector: source.vector, 
            baseStats: { 
                speed: (source.effectiveStats.speed ?? 0)*0.05, 
            }, 
            category: DropSystem.randomCategory(luck), 
            tier: DropSystem.randomTier(luck)
        })
        this._items.push(item)
    }

    handleItemsCollection(){
        for(const collector of this._game.entities){
            if(!collector.isActive || !collector.isCollector) continue
            for(const item of this._items){
                if(!Entity.detectCollision(collector, item)) continue
                collector.addEffect(new Effect(DropSystem.randomEffect(item.category, item.tier)))
                item.remove()
            }
        }
    }

    cleanupItems(){
        this._items = this._items.filter(item => item.isActive)
    }

    update(dt){
        for(const item of this._items) item.update(dt)
        this.cleanupItems()
        this.handleItemsCollection()
    }

    render(ctx){
        for(const item of this._items) item.render(ctx)
    }
}
