// scripts/engine/entities/meteorites/RockyMeteorite.js

// Partiellement écrit à la main
class RockyMeteorite extends Meteorite {
    static TYPE = "rocky"

    static DEFAULT_SIZE = 1.25

    // Valeurs ajustées par ChatGPT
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

    // Idée de Baha Zlitni. Valeurs ajustées par ChatGPT.
    static applyGrowth(stats, n){
        const { size } = stats
        // Les PV sont proportionnels à la surface. Les fragments conservent donc le même pourcentage de PV que de surface.
        stats.maxHp = this.STATS.maxHp * size ** 2 * (1 + 0.12 * n + 0.004 * n ** 2)
        stats.armor = (stats.armor + 1.5 * n) * Math.sqrt(size)
        stats.damage *= size ** 1.5 * (1 + 0.10 * n)
    }

    drop(luck){ return this.isDebris ? false : super.drop(luck) }

    // Valeurs ajustées par ChatGPT
    get emission(){
        return [
            {
                jet: { count: [3, 5], sigma: [0.18, 0.32] },
                color: "amber",
                count: [Math.round(13*this.size), Math.round(19*this.size)],
                size: [3, 7],
                speed: [70, 250],
                lifetime: [80, 180]
            },
            {
                jet: { count: [4, 7], sigma: [0.25, 0.45] },
                color: "brown",
                count: [Math.round(20*this.size), Math.round(30*this.size)],
                size: [3, 8],
                speed: [50, 200],
                lifetime: [500, 1050],
            },
            {
                jet: { count: [5, 8], sigma: [0.10, 0.22] },
                color: "fire",
                count: [Math.round(45*this.size), Math.round(65*this.size)],
                size: [1, 3],
                speed: [160, 530],
                lifetime: [150, 420],
            },
        ]
        
    }

    // Valeurs ajustées par ChatGPT
    get onImpactConfig(){
        return { 
            fragmentation: {
                maxCount: 6,
                minSize: 0.35,
                areaRetention: 0.35,
                Constructor:
                    (id, speed, size, vector) => new RockyMeteorite({
                        id,
                        x: this.x,
                        y: this.y,
                        size,
                        vector,
                        level: this.level,
                        isDebris: true,
                        baseStats: { ...RockyMeteorite.getBaseStats(size, this.level), speed }
                    })
            },
            explosion: {
                shockwaves: [],
                emission: this.emission
            }
        }
    } 

    get onDestructionConfig(){
        return this.onImpactConfig
    }

    // Valeurs ajustées par ChatGPT
    get trailProps(){
        const damage = 1 - this.hpPercentage
        return {
            frequency: Math.min(96, this.trailIntensity*(58 + 30*damage)),
            spread: (30 + 15*damage)*Math.PI/180,
            exhaustSpeed: [75, 145],
            lifetime: [300, 600],
            size: [2, 5],
            color: "brown"
        }
    }
}
