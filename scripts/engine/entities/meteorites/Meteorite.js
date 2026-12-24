// scripts/engine/entities/meteorites/Meteorite.js

class Meteorite extends Obstacle {
    static TYPE = "meteorite";
    static DEFAULT_SIZE = 1;
    static DEFAULT_WIDTH = 60;
    static DEFAULT_HEIGHT = 60;

    // Resolve subclasses after their scripts have loaded.
    static get CLASSES(){
        return {
            [RockyMeteorite.TYPE]: RockyMeteorite,
            [MetallicMeteorite.TYPE]: MetallicMeteorite,
            [CrystalMeteorite.TYPE]: CrystalMeteorite,
            [VolcanicMeteorite.TYPE]: VolcanicMeteorite
        };
    }

    static create(type, config) {
        const classes = this.CLASSES;
        if (!Object.hasOwn(classes, type))
            throw new Error(`Unknown meteorite type: ${type}`);

        return new classes[type](config);
    }

    // For existing renderers that receive only a meteorite type.
    static getVisuals(type) {
        const classes = this.CLASSES;
        return Object.hasOwn(classes, type) ? classes[type].VISUALS : RockyMeteorite.VISUALS;
    }

    static getBaseStats(size = this.DEFAULT_SIZE, level = 1) {
        if (!Number.isFinite(size) || size <= 0)
            throw new RangeError("Meteorite size must be positive.");
        if (!Number.isInteger(level) || level < 1)
            throw new RangeError("Meteorite level must be a positive integer.");

        const base = this.STATS;
        const n = level - 1;
        const mass = size ** 1.5;

        return {
            ...base,
            size,
            maxHp: base.maxHp * mass * (1 + 0.075 * n + 0.002 * n ** 2),
            // Smaller meteorites travel faster, with a bounded speed boost for tiny ones.
            velocity: base.velocity * (2 / (1 + size)) * (1 + 0.4 * n / (n + 15)),
            xpReward: Math.round(base.xpReward * mass * (1 + 0.08 * n)),
            hpRegen: 0,
            damageReduction: 0
        };
    }

    constructor({
        id, x, y, size, level = 1, vector = [0, 1], isDebris = false,
        width = new.target.DEFAULT_WIDTH, height = new.target.DEFAULT_HEIGHT,
        baseStats, baseTags = []
    }) {
        super({
            id, x, y, width, height, vector,
            baseStats: baseStats ?? new.target.getBaseStats(size, level),
            baseTags,
            shape: "circle"
        });
        this._isDebris = isDebris;
        this._level = level;
    }

    get isDebris(){ return this._isDebris; }
    get level(){ return this._level; }
}
