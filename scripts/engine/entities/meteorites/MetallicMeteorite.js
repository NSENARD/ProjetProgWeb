// scripts/engine/entities/meteorites/MetallicMeteorite.js

class MetallicMeteorite extends Meteorite {
    static TYPE = "metallic-meteorite"

    static STATS = {
        maxHp: 150,
        armor: 120,
        magicResist: 0,
        speed: 200,
        damage: 150,
        power: 0,
        xpReward: 160,
    }

    static applyGrowth(stats, n) {
        const { size } = stats
        // Thick plating scales directly with size and gains the most armor per level.
        stats.armor = (stats.armor + 3 * n) * size
        stats.damage *= size ** 1.5 * (1 + 0.10 * n)
    }

    // Proposed by ChatGPT
    get trailProps(){
        return {
            frequency: Math.min(96, 78*this.trailIntensity),
            spread: Math.PI/10,
            exhaustSpeed: [100, 190],
            lifetime: [210, 390],
            size: TrailEmitter.size(2, 3, this.particleScale),
            color: "silver"
        }
    }

    // Proposed by ChatGPT
    get explosionProps(){
        const scale = this.particleScale
        return {
            jets: { count: [3, 6], sigma: [0.025, 0.09], weight: [1, 4] },
            layers: [
                {
                    color: "silver", count: Math.round(26*scale), size: [3, 7],
                    speed: [85, 280], lifetime: [320, 680],
                    sizeExponent: 0.6, referenceSize: 4
                },
                {
                    color: "gold", count: Math.round(65*scale), size: [1, 3],
                    speed: [220, 680], lifetime: [130, 350],
                    jetProbability: 0.9, speedExponent: 0.75
                },
                {
                    color: "white", count: Math.round(14*scale), size: [3, 6],
                    speed: [90, 320], lifetime: [65, 150]
                }
            ]
        }
    }
}
