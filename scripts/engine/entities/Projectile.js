// scripts/engine/entities/Projectile.js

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
        isCritical
    }) {
        super({
            id,
            x,
            y,
            width,
            height,
            vector,
            baseStats,
            hitbox,
            shape
        });

        this._ownerId = ownerId;
        this._distanceTraveled = 0;
        this._isCritical = isCritical;
    }

    get distanceTraveled(){ return this._distanceTraveled; }
    get ownerId(){ return this._ownerId; }

    get isExpired(){ return false; }
    get isCritical(){ return this._isCritical; }

    canHit(entity) {
        if (!(entity instanceof DamageableEntity) || !entity.isAlive || entity.isRemoved) return false;
        if (this.ownerId == null) return true;
        return entity.id !== this.ownerId 
            && entity.ownerId !== this.ownerId 
            && entity.parent?.id !== this.ownerId;
    }

    move(distance) {
        const [vx, vy] = this.vector;
        this.x += vx*distance;
        this.y += vy*distance;
        this._distanceTraveled += distance;
    }
}
