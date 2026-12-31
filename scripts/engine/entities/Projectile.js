// scripts/engine/entities/Projectile.js

// Écrit à la main par Baha Zlitni
class Projectile extends Entity {
    constructor({
        id,
        ownerId,
        x,
        y,
        width,
        height,
        vector,
        baseStats,
        hitbox,
        shape,
        isCritical,
        spriteSrc = null,
        onHitEffects = []
    }){
        super({
            id,
            x,
            y,
            width,
            height,
            vector,
            baseStats,
            hitbox,
            shape,
            spriteSrc
        })

        this._ownerId = ownerId
        this._distanceTraveled = 0
        this._isCritical = isCritical
        this._onHitEffects = new Map()
        for(const onHit of onHitEffects){
            const effect = onHit.effect
            if(effect.damageOverTime) effect.damageOverTime.source = this
            this._onHitEffects.set(effect.id, effect)
        }
    }

    get distanceTraveled(){ return this._distanceTraveled }
    get ownerId(){ return this._ownerId }
    get onHitEffects(){ return this._onHitEffects.values() }

    get isExpired(){ return false }
    get isActive(){ return super.isActive && !this.isExpired }
    get isCritical(){ return this._isCritical }

    canHit(entity){
        return this.isActive && this.isValidTarget(entity)
    }

    // L'onde de choc conserve les règles de ciblage après la destruction de la roquette.
    isValidTarget(entity){
        if (!(entity instanceof DamageableEntity) || !entity.isActive) return false
        if (this.ownerId == null) return true
        return entity.id !== this.ownerId 
            && entity.ownerId !== this.ownerId 
            && entity.parent?.id !== this.ownerId
    }

    move(distance){
        if(!this.canMove) return
        const [vx, vy] = this.vector
        this.x += vx*distance
        this.y += vy*distance
        this._distanceTraveled += distance
    }

    hasOnHitEffect(id){ 
        const effect = this._onHitEffects.get(id)
        return effect !== undefined && !effect.isExpired
    }
    hasOnHitEffectTag(tag){
        for (const effect of this.onHitEffects){
            if (!effect.isExpired && effect.hasTag(tag)) return true
        }
        return false
    }

    addEffect(effect){}

    get isGhosted(){ return false }
    get isInvulnerable(){ return true }
    get isImmuneToCrowdControl(){ return false }
    get isImmuneToPhysicalDamage(){ return false }
    get isImmuneToMagicDamage(){ return false }
    get isBurning(){ return this.hasOnHitEffectTag(Effect.TAGS.BURNING) }
    get isStunned(){ return false }
    get isRooted(){ return false }
    get isSlowed(){ return this.hasOnHitEffectTag(Effect.TAGS.SLOWED) }
    get isSilenced(){ return false }
    get isDisarmed(){ return false }
}
