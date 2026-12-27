// scripts/engine/entities/meteorites/MetallicMeteorite.js

class MetallicMeteorite extends Meteorite {
    static TYPE = "metallic"
    static STATS = {
        maxHp: 150,
        armor: 120,
        magicResist: 0,
        speed: 200,
        damage: 150,
        power: 0,
        xpReward: 160,
        reflectivity: 1,
    }

    static applyGrowth(stats, n) {
        const { size } = stats
        // L'épaisseur du blindage est proportionnelle à la taille. Ce type de météorite gagne le plus d'armure par niveau.
        stats.armor = (stats.armor + 3 * n) * size
        stats.damage *= size ** 1.5 * (1 + 0.10 * n)
    }

    // Proposé par ChatGPT
    get trailProps(){
        return {
            frequency: Math.min(96, 78*this.trailIntensity),
            spread: Math.PI/10,
            exhaustSpeed: [100, 190],
            lifetime: [210, 390],
            size: [2, 3],
            color: "silver"
        }
    }

    // Valeurs ajustées par ChatGPT
    get emission(){
        return [
            {
                jet: { count: [5, 8], sigma: [0.04, 0.09] },
                color: "silver", 
                count: [Math.round(21*this.size), Math.round(31*this.size)],
                size: [3, 7],
                speed: [85, 280], 
                lifetime: [320, 680],
            },
            {
                jet: { count: [9, 14], sigma: [0.02, 0.06] },
                color: "gold", 
                count: [Math.round(52*this.size), Math.round(78*this.size)],
                size: [1, 3],
                speed: [220, 680], 
                lifetime: [130, 350],
            },
            {
                jet: { count: [3, 6], sigma: [0.08, 0.15] },
                color: "white", 
                count: [Math.round(11*this.size), Math.round(17*this.size)],
                size: [3, 6],
                speed: [90, 320], 
                lifetime: [65, 150]
            }
        ]
    }

    get onDestructionConfig(){ return this.onImpactConfig }

    // Proposé par ChatGPT
    get onImpactConfig(){
        return {
            explosion: {
                shockwaves: [],
                emission: this.emission
            }
        }
    }
}
