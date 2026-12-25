// scripts/engine/entities/meteorites/RockyMeteorite.js

class RockyMeteorite extends Meteorite {
    static TYPE = "rocky-meteorite"
    static DEFAULT_SIZE = 1.25

    static STATS = {
        maxHp: 100,
        armor: 30,
        magicResist: 30,
        speed: 300,
        damage: 100,
        power: 0,
        xpReward: 60,
        reflectivity: 0,
    }

    static MECHANICS = {
        fragmentation: {
            minSize: 0.35,
            areaRetention: 0.65,
            maxCount: 6,
            speedMultiplier: 1.5,
            speedRandomness: 0.2
        }
    }

    static applyGrowth(stats, n) {
        const { size } = stats
        // HP scales with area so fragmentation preserves the retained fraction of HP.
        stats.maxHp = this.STATS.maxHp * size ** 2 * (1 + 0.12 * n + 0.004 * n ** 2)
        stats.armor = (stats.armor + 1.5 * n) * Math.sqrt(size)
        stats.damage *= size ** 1.5 * (1 + 0.10 * n)
    }

    // Proposed by ChatGPT
    get trailProps(){
        const damage = 1 - this.hpPercentage
        return {
            frequency: Math.min(96, this.trailIntensity*(58 + 30*damage)),
            spread: (30 + 15*damage)*Math.PI/180,
            exhaustSpeed: [75, 145],
            lifetime: [300, 600],
            size: TrailEmitter.size(2, 5, this.particleScale),
            color: "brown"
        }
    }

    // Proposed by ChatGPT
    get explosionProps(){
        const scale = this.particleScale*(this.isDebris ? 0.6 : 1)
        return {
            jets: { count: [3, 5], sigma: [0.12, 0.35], weight: [1, 2] },
            layers: [
                {
                    color: "brown", count: Math.round(25*scale), size: [3, 4 + Math.round(6*scale)],
                    speed: [50, 200], lifetime: [500, 1050],
                    jetProbability: 0.35, sizeExponent: 0.55, referenceSize: 5
                },
                {
                    color: "fire", count: Math.round(55*scale), size: [1, 3],
                    speed: [160, 530], lifetime: [150, 420],
                    jetProbability: 0.65, speedExponent: 1.5
                },
                {
                    color: "amber", count: Math.round(16*scale), size: [3, 7],
                    speed: [70, 250], lifetime: [80, 180]
                }
            ]
        }
    }
}
