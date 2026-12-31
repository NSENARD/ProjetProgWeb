// scripts/engine/entities/damage-sources/DamageSource.js

// Écrit à la main par Baha Zlitni
class DamageSource extends GameObject {
    constructor({ id, parent, x, y, angle = 0, baseStats = {}, onHitEffects = [] }){
        super({ id, baseStats })

        if(!(parent instanceof ArmedEntity))
            throw Error("Invalid parent: Must be an instance of ArmedEntity.")

        this._parent = parent
        this._x = x
        this._y = y
        this._relativeAngle = angle

        this._onHitEffects = new Map()
        for(const effect of onHitEffects)
            this.addOnHitEffect(effect)
    }

    get parent(){ return this._parent }
    get luck(){ return this.parent.luck }
    get isActive(){ return super.isActive && this.parent.isActive }
    get onHitEffects(){ return this._onHitEffects.values() }
    removeOnHitEffect(id){ this._onHitEffects.delete(id) }
    addOnHitEffect(effect){
        if(this.isActive) this._onHitEffects.set(effect.id, effect)
    }
    clearOnHitEffects(){ this._onHitEffects.clear() }

    updateActive(dt){
        super.updateActive(dt)
        for(const effect of this.onHitEffects){
            effect.update(dt)
            if(effect.isExpired) this.removeOnHitEffect(effect.id)
        }
    }

    // Transformation
    get relativeX(){ return this._x }
    get relativeY(){ return this._y }
    get relativePosition(){ return { x: this._x, y: this._y } }
    get relativeAngle(){ return this._relativeAngle }
    set relativePosition(position){ 
        this._x = position.x 
        this._y = position.y 
    }
    set relativeAngle(angle){ this._relativeAngle = angle }

    get x(){ return this.position.x }
    get y(){ return this.position.y }
    get position(){
        return this.parent.localToWorld(this.relativeX, this.relativeY)
    }
    get angle(){ return this.parent.angle + this.relativeAngle - Math.PI/2 }
    get vector(){
        const angle = this.angle
        return [ Math.cos(angle), Math.sin(angle) ]
    }

    // Autorisations d'attaque
    get canAttack(){
        return this.isActive && this.parent.canAttack
            && !this.isStunned
            && !this.isSuppressed
            && !this.isDisarmed
    }

    get canCast(){
        return this.isActive && this.parent.canCast
            && !this.isStunned
            && !this.isSuppressed
            && !this.isSilenced
    }
}
