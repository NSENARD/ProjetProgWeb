// scripts/engine/entities/meteorites/CrystalMeteorite.js

class CrystalMeteorite extends Meteorite {
    static TYPE = "crystal"
    static DEFAULT_SIZE = 0.75

    static STATS = {
        maxHp: 65,
        armor: 0,
        magicResist: 120,
        speed: 400,
        damage: 0,
        power: 100,
        xpReward: 180,
        explosionRadius: 140,
        reflectivity: 0.25,
        slowResistance: 1,
    }

    static applyGrowth(stats, n) {
        const { size } = stats
        // Les météorites de cristal résistent bien à la magie, mais leur armure et leur puissance d'impact augmentent peu.
        stats.armor = (stats.armor + 0.75 * n) * Math.sqrt(size)
        stats.magicResist = (stats.magicResist + 3 * n) * size
        stats.power *= size * (1 + 0.05 * n)
    }

    // Proposé par ChatGPT
    get trailProps(){
        const pulse = Math.sin(5*this.age/1000)
        return {
            frequency: Math.min(110, this.trailIntensity*(78 + 14*pulse)),
            spread: Math.PI/6,
            exhaustSpeed: [50, 130],
            lifetime: [400, 900],
            size: [1, 3],
            color: "ice"
        }
    }

    // Valeurs ajustées par ChatGPT
    get emission(){
        return [
            {
                jet: { count: [3, 5], sigma: [0.025, 0.055] },
                color: "cosmic", 
                count: [Math.round(26*this.size), Math.round(38*this.size)],
                size: [2, 5],
                speed: [45, 190], 
                lifetime: [370, 750],
            },
            {
                jet: { count: [6, 9], sigma: [0.008, 0.025] },
                color: "ice", 
                count: [Math.round(60*this.size), Math.round(84*this.size)],
                size: [1, 4],
                speed: [110, 530], 
                lifetime: [230, 460],
            }
        ]
    }

    get onImpactConfig(){
        return { 
            effects: [ Effect.stunned(2000) ], 
            explosion: {
                shockwaves: [],
                emission: this.emission
            } 
        }
    }

    get onDestructionConfig(){
        const radius = this.effectiveStats.explosionRadius
        return {
            explosion: {
                shockwaves: [
                    {
                        delay: 0,
                        radius,
                        power: 0,
                        onHitEffects: [ Effect.slowed(0.3, 2000) ],
                        visuals: {
                            color: "#536DFE",
                            highlight: "#B3E5FC",
                            opacity: 0.60,
                            thickness: 1
                        }
                    },
                    {
                        delay: 300,
                        radius,
                        power: 0,
                        onHitEffects: [ Effect.slowed(0.6, 3000) ],
                        visuals: {
                            color: "#00E5FF",
                            highlight: "#E0FFFF",
                            opacity: 0.90,
                            thickness: 2
                        }
                    }
                ],
                emission: this.emission
            }
        }
    }
}
