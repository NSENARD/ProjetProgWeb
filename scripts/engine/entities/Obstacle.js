// scripts/engine/entities/Obstacle.js

// Écrit à la main par Baha Zlitni
class Obstacle extends DamageableEntity {
    static REFERENCE_DROP_PROBABILITY = 0.2 // luck = 0 => 20% probabilité de drop

    constructor(config){ super(config) }

    drop(luck){
        const s = sig(luck/DropSystem.LUCK_SENTINEL)
        return Math.random() < 1 - (1 - Obstacle.REFERENCE_DROP_PROBABILITY)*4*s*(1- s)
    }
}