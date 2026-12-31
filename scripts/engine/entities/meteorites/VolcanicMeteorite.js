// scripts/engine/entities/meteorites/VolcanicMeteorite.js

// Partiellement écrit à la main
class VolcanicMeteorite extends Meteorite {
    static TYPE = "volcanic"
    static STATS = {
        maxHp: 80,
        armor: 45,
        magicResist: 20,
        speed: 300,
        damage: 50,
        power: 100,
        xpReward: 200,
        reflectivity: 0,
        explosionRadius: 100,
    }

    // Les météorites volcaniques ne prennent pas des dégats de brulures! C'est logique :)
    static getBaseTags(){ return [Effect.TAGS.IMMUNE_TO_BURN_DAMAGE] }

    // Idée de Baha Zlitni. Valeurs ajustées par ChatGPT.
    static applyGrowth(stats, n){
        const { size } = stats
        // La puissance du noyau en fusion est proportionnelle à la surface, tandis que les dégâts physiques à l'impact augmentent plus lentement.
        stats.armor = (stats.armor + 0.75 * n) * Math.sqrt(size)
        stats.magicResist = (stats.magicResist + 0.75 * n) * Math.sqrt(size)
        stats.damage *= size * (1 + 0.05 * n)
        stats.power *= size ** 2 * (1 + 0.15 * n)
    }

    get onImpactConfig(){
        return { 
            effects: [ 
                Effect.burning(0.4*this.power, "true", 3000, 1000) 
            ],
            explosion: { emission: this.emission }
        }
    } 

    // Valeurs ajustées par ChatGPT
    get emission(){
        return [
            {
                jet: { count: [0, 0], sigma: [0, 0] },
                color: "smoke", 
                count: [Math.round(14*this.size), Math.round(22*this.size)],
                size: [5, 10],
                speed: [45, 145],
                lifetime: [380, 760]
            },
            {
                jet: { count: [4, 7], sigma: [0.15, 0.30] },
                color: "lava", 
                count: [Math.round(34*this.size), Math.round(50*this.size)],
                size: [3, 8],
                speed: [80, 305], 
                lifetime: [380, 850],
            },
            {
                jet: { count: [8, 13], sigma: [0.20, 0.40] },
                color: "fire",
                count: [Math.round(45*this.size), Math.round(65*this.size)],
                size: [1, 4],
                speed: [190, 550],
                lifetime: [180, 440],
            }
        ]
    }

    // Valeurs ajustées par ChatGPT
    get onDestructionConfig(){
        const radius = this.effectiveStats.explosionRadius
        return {
            explosion: {
                shockwaves: [
                    {
                        delay: 0,
                        radius,
                        power: 0.3*this.power,
                        onHitEffects: [],
                        visuals: {
                            color: "#E53935",
                            highlight: "#FF8A65",
                            opacity: 0.65,
                            thickness: 1
                        }
                    },
                    {
                        delay: 200,
                        radius,
                        power: 0.6*this.power,
                        onHitEffects: [
                            Effect.burning(0.2*this.power, "true", 3000, 1000)
                        ],
                        visuals: {
                            color: "#FF6D00",
                            highlight: "#FFF59D",
                            opacity: 0.95,
                            thickness: 2
                        }
                    }
                ],
                emission: this.emission
            }
        }
    }

    // Proposé par ChatGPT
    get trailProps(){
        const t = this.age/1000
        const damage = 1 - this.hpPercentage
        const pulse = 0.6*Math.sin(9*t) + 0.4*Math.sin(21*t)
        const eruption = (1 + pulse)/2
        return {
            frequency: Math.min(185, this.trailIntensity*(95 + (55 + 55*damage)*eruption)),
            spread: (30 + 12*damage + 8*eruption)*Math.PI/180,
            exhaustSpeed: [115, 230 + 50*eruption],
            lifetime: [200, 550],
            size: [2, 6],
            color: "lava"
        }
    }
}
