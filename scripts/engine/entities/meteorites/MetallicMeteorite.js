// scripts/engine/entities/meteorites/MetallicMeteorite.js

class MetallicMeteorite extends Meteorite {
    static TYPE = "metallic-meteorite";
    static DEFAULT_SIZE = 1;

    static STATS = {
        maxHp: 150,
        armor: 120,
        magicResist: 0,
        velocity: 200,
        damage: 150,
        power: 0,
        xpReward: 160,
    };

    static MECHANICS = {};

    static VISUALS = {
        debris: ["#20232E", "#484D60", "#828B9D", "#BEC8D6"],
        sparks: ["#828B9D", "#BEC8D6", "#F5FAFF"],
        trail: ["#484D60", "#828B9D", "#BEC8D6"],
        fire: null,
        shockwave: null
    };

    static getBaseStats(size = this.DEFAULT_SIZE, level = 1) {
        const stats = super.getBaseStats(size, level);
        const n = level - 1;

        // Thick plating scales directly with size and gains the most armor per level.
        stats.armor = (stats.armor + 3 * n) * size;
        stats.damage *= size ** 1.5 * (1 + 0.10 * n);
        return stats;
    }
}
