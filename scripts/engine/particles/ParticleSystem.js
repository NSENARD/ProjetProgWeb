// scripts/

// Handmade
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

    explode({ x, y, explosionProps }){
        if(explosionProps)
            ExplosionEmitter.explode({ x, y, props: explosionProps }, this._spawn)
    }

    clear(){
        this._emitters.clear()
        this._particles.length = 0
    }

    update(dt){
        // Update all particles
        for(const particle of this._particles) particle.update(dt)
        
        // Cleanup expired particles
        this._particles = this._particles.filter(particle => !particle.isExpired)

        // Update all emitters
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
