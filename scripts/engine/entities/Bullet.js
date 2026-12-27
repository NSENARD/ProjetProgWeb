// scripts/engine/entities/Bullet.js

// Écrit à la main par Baha Zlitni, relu par Senard Noé
class Bullet extends Projectile {
    static DEFAULT_WIDTH = 6
    static DEFAULT_HEIGHT = 12

    constructor({
        id,
        ownerId,
        x,
        y,
        vector,
        baseStats,
        onHitEffects,
        isCritical = false
    }) {
        super({
            id,
            ownerId,
            x,
            y,
            width: Bullet.DEFAULT_WIDTH,
            height: Bullet.DEFAULT_HEIGHT,
            vector,
            baseStats,
            onHitEffects,
            hitbox: {
                x: 0,
                y: 0,
                width: 1,
                height: 1
            },

            shape: "rectangle",
            isCritical
        })
    }

    get remainingRange() {
        return Math.max(0, (this.effectiveStats.range ?? 0) - this.distanceTraveled)
    }

    get isExpired() {
        return this.remainingRange <= 0
    }

    update(dt) {
        super.update(dt)

        if (this.isExpired) return

        const distance = Math.min(
            this.speed*dt/1000,
            this.remainingRange
        )

        this.move(distance)
    }
}
