// scripts/engine/entities/GameObject.js

// Écrit à la main par Baha Zlitni et Senard Noé
class GameObject {
    constructor({ id, baseStats, baseTags = [] }){
        this._id = id
        this._spawnTime = now()
        this._baseStats = Object.freeze({ ...baseStats })
        this._effectiveStats = this._baseStats
        this._effects = new EffectMap()
        this._baseTags = new Set(baseTags)
        this._isRemoved = false

        // Événements locaux
        this._events = null
    }
    get id(){ return this._id }
    get spawnTime(){ return this._spawnTime }
    get effects(){ return this._effects.values() }

    get events(){ return this._events ??= new EventTarget() }
    emit(type, detail = {}){
        this._events?.dispatchEvent(
            new CustomEvent(type, { detail })
        )
    }

    get luck(){ return this.effectiveStats.luck ?? 0 }
    drop(luck){ return false }

    get isRemoved(){ return this._isRemoved }
    remove(){ this._isRemoved = true }
    get isActive(){ return !this.isRemoved }

    get baseStats(){ return this._baseStats }
    get effectiveStats(){ return this._effectiveStats }

    set baseStats(stats){
        this._baseStats = Object.freeze({ ...stats })
        this.applyEffects()
    }

    getEffect(id){
        return this._effects.get(id)
    }
    
    // Écrit à la main par Baha Zlitni
    addEffect(effect){
        if(!this.isActive) return false
        if(effect.hasTag(Effect.TAGS.BURNING) && this.isImmuneToBurnDamage) return false
        if(effect.family === Effect.FAMILIES.CROWD_CONTROL && this.isImmuneToCrowdControl) return false

        // Appliquer la ténacité.
        let duration = effect.duration
        if(effect.family === Effect.FAMILIES.CROWD_CONTROL){
            const tenacity = this.effectiveStats.tenacity ?? 0
            duration *= 1 - tenacity
        }

        if(duration <= 0) return false
        if(duration !== effect.duration) effect.duration = duration

        // Prolonger la brûlure sans retarder la prochaine application de dégâts.
        const current = this._effects.get(effect.id, effect.tier)
        if(current && effect.damageOverTime?.source){
            current.refresh()
            this.emit("effect-applied", { effect: current })
            return true
        }

        // Plusieurs effets peuvent maintenir le même état.
        const newTags = new Set(effect.tags.filter(tag => !this.hasEffectTag(tag)))

        this._effects.set(effect.id, effect)
        this.applyEffects()

        this.emit("effect-applied", { effect })

        for(const tag of newTags){
            if(!this.hasEffectTag(tag)) continue
            this.emit("state-entered", { tag })
        }

        return true
    }

    removeEffect(id){
        if(this._effects.delete(id))
            this.applyEffects()
    }

    cleanse(){
        let dirty = false

        for(const effect of this._effects.values()){
            if(!effect.isCleansable) continue

            this._effects.delete(effect.id)
            dirty = true
        }

        if(dirty){
            this.applyEffects()
            this.emit("cleansed")
        }
        return dirty
    }

    // Écrit à la main par Baha Zlitni et Senard Noé
    applyEffects(){
        const mods = {}

        for(const key of Object.keys(this._baseStats))
            mods[key] = { add: 0, percent: 0, multiply: 1 }

        let slow = 1
        for(const effect of this._effects.values()){
            if (effect.isExpired) continue
            for (const [key, mod] of Object.entries(effect.modifiers)){
                const m = mods[key]
                if (!m) continue
                m.add += mod.add ?? 0
                m.percent += mod.percent ?? 0
                if (key === "speed" && (mod.tag === Effect.TAGS.SLOWED || effect.hasTag(Effect.TAGS.SLOWED)))
                    slow *= mod.multiply ?? 1
                else m.multiply *= mod.multiply ?? 1
            }
        }
        const stats = {}
        for(const [key, base] of Object.entries(this.baseStats)){
            const m = mods[key]
            stats[key] = (base + m.add) * (1 + m.percent) * m.multiply
        }

        if(mods.speed) stats.speed *= clamp(0, slow, 1)
        this._effectiveStats = Object.freeze(stats)
    }

    // Les sous-classes complètent updateActive sans répéter le contrôle du cycle de vie.
    update(dt, ...args){
        if(this.isActive) this.updateActive(dt, ...args)
    }

    updateActive(dt){
        const expired = this._effects.update(dt)
        if (expired) this.applyEffects()
    }

    // Prédicats.
    hasStat(stat){ return this._baseStats[stat] !== undefined }
    hasEffect(id, tier = null){  return this._effects.has(id, tier) }
    hasEffectTag(tag){
        if (this._baseTags.has(tag)) return true
        return this._effects.hasTag(tag)
    }

    get isGhosted(){ return this.hasEffectTag(Effect.TAGS.GHOSTED) }
    get isInvulnerable(){ return this.hasEffectTag(Effect.TAGS.INVULNERABLE) }
    get isImmuneToCrowdControl(){ return this.hasEffectTag(Effect.TAGS.IMMUNE_TO_CROWD_CONTROL) }
    get isImmuneToPhysicalDamage(){ return true }
    get isImmuneToMagicDamage(){ return true }
    get isImmuneToBurnDamage(){ return this.hasEffectTag(Effect.TAGS.IMMUNE_TO_BURN_DAMAGE) }
    get isBurning(){ return this.hasEffectTag(Effect.TAGS.BURNING) && !this.isImmuneToBurnDamage }
    get isStunned(){ return this.hasEffectTag(Effect.TAGS.STUNNED) }
    get isRooted(){ return this.hasEffectTag(Effect.TAGS.ROOTED) }
    get isSlowed(){ return this.hasEffectTag(Effect.TAGS.SLOWED) }
    get isSilenced(){ return this.hasEffectTag(Effect.TAGS.SILENCED) }
    get isDisarmed(){ return this.hasEffectTag(Effect.TAGS.DISARMED) }

    get isCollector(){ return false }

    // La suppression ignore l'immunité aux effets de contrôle !
    get isSuppressed(){ return this.hasEffectTag(Effect.TAGS.SUPPRESSED) }

    get canMove(){ return this.isActive && !this.isRooted && !this.isStunned && !this.isSuppressed }
    get canAttack(){ return false }
    get canCast(){ return false }

    canCastAbility(ability){ return false }

    canTakeDamage(damageType){ return false }
    canCollideWith(entity){ return false }
}
