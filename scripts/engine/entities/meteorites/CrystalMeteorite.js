// scripts/engine/entities/meteorites/CrystalMeteorite.js

class CrystalMeteorite extends Meteorite {
    static TYPE = "crystal-meteorite";
    static DEFAULT_SIZE = 0.75;

    static STATS = {
        maxHp: 65,
        armor: 0,
        magicResist: 120,
        velocity: 400,
        damage: 0,
        power: 100,
        xpReward: 180,
    };

    static MECHANICS = {
        impact: {
            stunDuration: 2000
        },
        explosion: {
            radius: 120,
            slow: 0.6,
            slowDuration: 2000,
            shockwaves: [
                { delay: 0, slowRatio: 0.4 },
                { delay: 140, slowRatio: 1 }
            ]
        }
    };

    static VISUALS = {
        debris: ["#101D4D", "#1746A2", "#008FE8", "#00E5FF"],
        sparks: ["#008FE8", "#00E5FF", "#C4FFFF"],
        trail: ["#1746A2", "#008FE8", "#00E5FF"],
        fire: null,
        shockwave: {
            color: "#29D9FF",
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

        // Crystals resist magic strongly but gain little armor or impact power.
        stats.armor = (stats.armor + 0.75 * n) * Math.sqrt(size);
        stats.magicResist = (stats.magicResist + 3 * n) * size;
        stats.power *= size * (1 + 0.05 * n);
        return stats;
    }
}
