// scripts/engine/entities/meteorites/Meteorite.js

// Écrit à la main par Senard Noé et … 
class Meteorite extends Obstacle {
    static DEFAULT_SIZE = 1
    static DEFAULT_WIDTH = 60
    static DEFAULT_HEIGHT = 60

    // Résoudre les références aux sous-classes une fois leurs scripts chargés.
    static get CLASSES(){
        return {
            "rocky": RockyMeteorite,
            "metallic": MetallicMeteorite,
            "crystal": CrystalMeteorite,
            "volcanic": VolcanicMeteorite
        }
    }

    static create(type, config) {
        return new this.CLASSES[type](config)
    }

    // Idée de Baha Zlitni. Valeurs ajustées par ChatGPT.
    static getBaseStats(size = this.DEFAULT_SIZE, level = 1) {
        if (size <= 0) throw new RangeError("Meteorite size must be positive.")
        if (level < 1) throw new RangeError("Meteorite level must be a positive integer.")

        const base = this.STATS
        const n = level - 1
        const mass = size ** 1.5

        const stats = {
            ...base,
            size,
            maxHp: base.maxHp * mass * (1 + 0.075 * n + 0.002 * n ** 2),
            // Les petites météorites se déplacent plus vite, mais le bonus de vitesse est plafonné pour les plus petites.
            speed: base.speed * (2 / (1 + size)) * (1 + 0.4 * n / (n + 15)),
            xpReward: Math.round(base.xpReward * mass * (1 + 0.08 * n)),
            hpRegen: 0,
            damageReduction: 0
        }

        this.applyGrowth(stats, n)
        return stats
    }

    static getBaseTags(level){ return [] }

    constructor({
        id, x, y, size, level = 1, vector = [0, 1], isDebris = false, baseStats = null
    }) {
        super({
            id, x, y, size, vector,
            baseStats: baseStats ?? new.target.getBaseStats(size, level),
            baseTags: new.target.getBaseTags(level),
            width: new.target.DEFAULT_WIDTH,
            height: new.target.DEFAULT_HEIGHT,
            spriteSrc: `obstacles/${new.target.TYPE}-meteorite`,
            shape: "circle"
        })
        this._isDebris = isDebris
        this._level = level

        this._emitters.push(new TrailEmitter({
            source: this,
            x: 0.5,
            y: 1,
            propsGetter: () => this.trailProps
        }))
    }

    get isDebris(){ return this._isDebris }
    get level(){ return this._level }

    // Proposé par ChatGPT
    get trailIntensity(){
        if(this.isRemoved || !this.isAlive) return 0
        const speed = clamp(0, this.speed/Math.max(1, this.constructor.STATS.speed), 1.5)
        return 0.65 + 0.35*speed
    }

    get power(){ return this.effectiveStats.power ?? 0 }
    get emission(){ return null }

    get volume(){ return (4/3)*Math.PI*this.radius**3 }
}
