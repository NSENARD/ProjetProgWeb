// scripts/engine/entities/Obstacle.js

class Obstacle extends DamageableEntity {
    static MECHANICS = {};
    static VISUALS = {
        debris: ["#808080"],
        sparks: ["#FFFFFF"],
        trail: ["#808080"],
        fire: null,
        shockwave: null
    };

    constructor({
        id, x, y,
        width, height,
        vector = [0, 0],
        baseStats = {},
        baseTags = [],
        hitbox = null,
        shape = "circle",
    }) {
        super({
            id, x, y, width, height, vector, hitbox, shape,
            baseTags, baseStats
        });
    }

    get mechanics(){ return this.constructor.MECHANICS; }
    get visuals(){ return this.constructor.VISUALS; }
}
