// scripts/engine/entities/meteorites/VolcanicMeteorite.js

class VolcanicMeteorite extends Meteorite {
    static TYPE = "volcanic-meteorite"

    static STATS = {
        maxHp: 80,
        armor: 45,
        magicResist: 20,
        speed: 300,
        damage: 50,
        power: 100,
        xpReward: 200,
        reflectivity: 0,
    }

    static MECHANICS = {
        impact: {
            burnDuration: 3000,
            burnPowerRatio: 0.4
        }
    }

    static applyGrowth(stats, n) {
        const { size } = stats
        // The molten core scales with area, while physical impact grows more slowly.
        stats.armor = (stats.armor + 0.75 * n) * Math.sqrt(size)
        stats.magicResist = (stats.magicResist + 0.75 * n) * Math.sqrt(size)
        stats.damage *= size * (1 + 0.05 * n)
        stats.power *= size ** 2 * (1 + 0.15 * n)
    }

    // Proposed by ChatGPT
    get trailProps(){
        const t = this.age/1000
        const damage = 1 - this.hpPercentage
        const pulse = 0.6*Math.sin(9*t + this._trailPhase) + 0.4*Math.sin(21*t + this._trailPhase)
        const eruption = (1 + pulse)/2
        return {
            frequency: Math.min(185, this.trailIntensity*(95 + (55 + 55*damage)*eruption)),
            spread: (30 + 12*damage + 8*eruption)*Math.PI/180,
            exhaustSpeed: [115, 230 + 50*eruption],
            lifetime: [200, 550],
            size: TrailEmitter.size(2, 6, this.particleScale),
            color: "lava"
        }
    }

    // Proposed by ChatGPT
    get explosionProps(){
        const scale = this.particleScale
        return {
            jets: { count: [2, 4], sigma: [0.09, 0.24], weight: [1, 3] },
            layers: [
                {
                    color: "smoke", count: Math.round(18*scale), size: [5, 10],
                    speed: [45, 145], lifetime: [380, 760]
                },
                {
                    color: "lava", count: Math.round(42*scale), size: [3, 8],
                    speed: [80, 305], lifetime: [380, 850],
                    jetProbability: 0.7, sizeExponent: 0.65, referenceSize: 4
                },
                {
                    color: "fire", count: Math.round(55*scale), size: [1, 4],
                    speed: [190, 550], lifetime: [180, 440],
                    jetProbability: 0.6, speedExponent: 1.4
                }
            ]
        }
    }
}
