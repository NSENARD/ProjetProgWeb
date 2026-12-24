// scripts/engine/entities/meteorites/VolcanicMeteorite.js

class VolcanicMeteorite extends Meteorite {
    static TYPE = "volcanic-meteorite";
    static DEFAULT_SIZE = 1;

    static STATS = {
        maxHp: 80,
        armor: 45,
        magicResist: 20,
        velocity: 300,
        damage: 50,
        power: 100,
        xpReward: 200,
        reflectivity: 0,
    };

    static MECHANICS = {
        impact: {
            burnDuration: 3000,
            burnPowerRatio: 0.4
        },
        explosion: {
            radius: 100,
            damagePowerRatio: 1.5,
            shockwaves: [
                { delay: 0, damageRatio: 0.3 },
                { delay: 140, damageRatio: 0.7 }
            ]
        }
    };

    static VISUALS = {
        debris: ["#540C15", "#B91C1C", "#FF4500"],
        sparks: ["#FF4500", "#FF9800", "#FFF176"],
        trail: ["#B91C1C", "#FF4500", "#FF9800"],
        fire: ["#B91C1C", "#FF4500", "#FF9800", "#FFF176"],
        shockwave: {
            color: "#FF7028",
            boundaryOpacity: 0.3,
            boundaryWidth: 1.5,
            boundaryDash: [5, 6],
            waves: [
                { width: 2, opacity: 0.6 },
                { width: 4, opacity: 0.9 }
            ]
        }
    };

    static getBaseStats(size = this.DEFAULT_SIZE, level = 1) {
        const stats = super.getBaseStats(size, level);
        const n = level - 1;

        // The molten core scales with area, while physical impact grows more slowly.
        stats.armor = (stats.armor + 0.75 * n) * Math.sqrt(size);
        stats.magicResist = (stats.magicResist + 0.75 * n) * Math.sqrt(size);
        stats.damage *= size * (1 + 0.05 * n);
        stats.power *= size ** 2 * (1 + 0.15 * n);
        return stats;
    }
}
