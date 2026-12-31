// scripts/engine/systems/ParticleSystem.js

// Écrit à la main par Senard Noé, relu/modifié par Baha Zlitni
class ParticleSystem {
    constructor(){
        this._emitters = new Map()
        this._particles = []
        this._spawn = config => this._particles.push(new Particle(config))
    }

    addEmitter(emitter){
        const source = emitter.source
        if(!this._emitters.has(source.id))
            this._emitters.set(source.id, [])
        this._emitters.get(source.id).push(emitter)
    }

    removeEmitters(id){ this._emitters.delete(id) }

    explode({ x, y, emission }){
        if(!emission) return
        for(const explosion of emission)
            ExplosionEmitter.explode({ x, y, explosion }, this._spawn)
    }

    clear(){
        this._emitters.clear()
        this._particles.length = 0
    }

    update(dt){
        // Mettre à jour toutes les particules.
        for(const particle of this._particles) particle.update(dt)
        
        // Supprimer les particules dont la durée de vie est écoulée.
        this._particles = this._particles.filter(particle => !particle.isExpired)

        // Mettre à jour tous les émetteurs.
        for(const emitters of this._emitters.values()){
            for(const emitter of emitters) 
                emitter.update(dt, this._spawn)
        }
    }

    render(ctx){
        ctx.save()
        for(const particle of this._particles) particle.render(ctx)
        ctx.restore()
    }
}
