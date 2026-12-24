// scripts/engine/entities/meteorites/RockyMeteorite.js

class RockyMeteorite extends Meteorite {
    static TYPE = "rocky-meteorite";
    static DEFAULT_SIZE = 1.25;

    static STATS = {
        maxHp: 100,
        armor: 30,
        magicResist: 30,
        velocity: 300,
        damage: 100,
        power: 0,
        xpReward: 60,
        reflectivity: 0,
    };

    static MECHANICS = {
        fragmentation: {
            minSize: 0.35,
            areaRetention: 0.65,
            maxCount: 6,
            velocityMultiplier: 1.5,
            velocityRandomness: 0.2
        }
    };

    static VISUALS = {
        debris: ["#30231F", "#604438", "#96664D", "#C99A72"],
        sparks: ["#C99A72", "#FFE0B2", "#FFFFFF"],
        trail: ["#604438", "#96664D", "#C99A72"],
        fire: null,
        shockwave: null
    };

    static getBaseStats(size = this.DEFAULT_SIZE, level = 1) {
        const stats = super.getBaseStats(size, level);
        const n = level - 1;

        // HP scales with area so fragmentation preserves the retained fraction of HP.
        stats.maxHp = this.STATS.maxHp * size ** 2 * (1 + 0.12 * n + 0.004 * n ** 2);
        stats.armor = (stats.armor + 1.5 * n) * Math.sqrt(size);
        stats.damage *= size ** 1.5 * (1 + 0.10 * n);
        return stats;
    }
}
