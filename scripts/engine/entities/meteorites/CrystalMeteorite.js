// scripts/engine/entities/meteorites/CrystalMeteorite.js

class CrystalMeteorite extends Meteorite {
    static TYPE = "crystal-meteorite"
    static DEFAULT_SIZE = 0.75

    static STATS = {
        maxHp: 65,
        armor: 0,
        magicResist: 120,
        speed: 400,
        damage: 0,
        power: 100,
        xpReward: 180,
    }

    static MECHANICS = {
        impact: {
            stunDuration: 2000
        }
    }

    static applyGrowth(stats, n) {
        const { size } = stats
        // Crystals resist magic strongly but gain little armor or impact power.
        stats.armor = (stats.armor + 0.75 * n) * Math.sqrt(size)
        stats.magicResist = (stats.magicResist + 3 * n) * size
        stats.power *= size * (1 + 0.05 * n)
    }

    // Proposed by ChatGPT
    get trailProps(){
        const pulse = Math.sin(5*this.age/1000 + this._trailPhase)
        return {
            frequency: Math.min(110, this.trailIntensity*(78 + 14*pulse)),
            spread: Math.PI/6,
            exhaustSpeed: [50, 130],
            lifetime: [400, 900],
            size: TrailEmitter.size(1, 3, this.particleScale),
            color: "cosmic"
        }
    }

    // Proposed by ChatGPT
    get explosionProps(){
        const scale = this.particleScale
        return {
            jets: { count: [6, 9], sigma: [0.015, 0.045], weight: [1, 1.5] },
            layers: [
                {
                    color: "cosmic", count: Math.round(32*scale), size: [2, 5],
                    speed: [45, 190], lifetime: [370, 750],
                    sizeExponent: 0.4, referenceSize: 3
                },
                {
                    color: "ice", count: Math.round(72*scale), size: [1, 4],
                    speed: [110, 530], lifetime: [230, 460],
                    jetProbability: 1, speedExponent: 0.85
                }
            ]
        }
    }
}
