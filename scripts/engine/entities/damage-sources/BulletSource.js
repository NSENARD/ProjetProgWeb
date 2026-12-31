// scripts/engine/entities/damage-sources/BulletSource.js

// Écrit à la main par Baha Zlitni
class BulletSource extends DamageSource {
    constructor({
        id,
        parent,
        x = 0.5,
        y = 0,
        angle = 0,
        onHitEffects,
        baseStats = {}
    }){
        super({
            id,
            parent,
            x,
            y,
            angle,
            onHitEffects,

            baseStats: {
                spread: Math.PI/18, // 10 degrés
                damage: 0,
                damageMultiplier: 1,
                ...baseStats
            }
        })

        this._attackProgress = 0
    }

    get damage(){
        const localDamage = this.effectiveStats.damage
        const parentDamage = this.parent.effectiveStats.damage ?? 0
        return this.effectiveStats.damageMultiplier*parentDamage + localDamage
    }

    emitProjectiles(spawn){
        if(!this.canAttack) return
        const { x, y } = this.position
        const angle = this.angle
        const damage = this.damage
        const spread = this.effectiveStats.spread
        const {
            bulletCount: count = 1,
            bulletSpeed: speed,
            bulletSize: size = 1,
            bulletRange: range,
            criticalChance = 0,
            criticalDamage = 0,
            lethality = 0,
            armorPenetration = 0,
        } = this.parent.effectiveStats

        for (let i = 0; i < count; i++){
            const offset = (i - (count - 1)/2)*spread
            const bulletAngle = angle + offset

            const isCritical = Math.random() < criticalChance

            spawn({
                ownerId: this.parent.id,
                onHitEffects: this.onHitEffects,

                x,
                y,

                vector: [
                    Math.cos(bulletAngle),
                    Math.sin(bulletAngle)
                ],

                baseStats: {
                    damage: damage*(isCritical ? criticalDamage : 1),
                    speed,
                    size,
                    range,
                    lethality,
                    armorPenetration,
                    luck: this.luck
                },
                isCritical,
            })
        }
    }

    fire(dt, spawn){
        if (dt <= 0 || !this.canAttack) return

        this._attackProgress += (this.parent.effectiveStats.attackSpeed ?? 1)*dt/1000

        while(this._attackProgress >= 1){
            this._attackProgress -= 1
            this.emitProjectiles(spawn)
        }
    }
}
