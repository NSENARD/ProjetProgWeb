// scripts/engine/particles/ExplosionEmitter.js

// Écrit à la main par Baha Zlitni
class ExplosionEmitter {
    static REFERENCE_PARTICLE_SPEED = 1000

    // Loi normale
    static randomAngle(jets){
        if(jets.length === 0) return U(0, 2*Math.PI)
        const jet = Uitem(jets)
        return N(jet.angle, jet.sigma) // θ ∼ N(μ_j, σ_j^2)
    }

    static explode({ x, y, explosion }, spawn){
        // Créer des jets aléatoires.
        const jets = []
        const jetCount = Ud(...explosion.jet.count) // J ∼ U(J_min,J_max)

        for(let i = 0; i < jetCount; i++){
            jets.push({ 
                angle: U(0, 2*Math.PI),  // μ_j ∼ U(0,2π)
                sigma: U(...explosion.jet.sigma) // σ_j ∼ U(σ_(min.j),σ_(max.j))
            })
        }

        // Créer les particules.
        const count = U(...explosion.count)
        for(let i = 0; i < count; i++){
            const size = Ud(...explosion.size) // Loi uniforme
            const lifetime = U(...explosion.lifetime) // Loi uniforme
            const color = Uitem(ParticlePalette[explosion.color]) // Loi uniforme
            const speed = ExplosionEmitter.REFERENCE_PARTICLE_SPEED/size**1.5

            const angle = ExplosionEmitter.randomAngle(jets) // Loi normale
            const velocity = [speed*Math.cos(angle), speed*Math.sin(angle)]
            spawn({ x, y, t: 0, velocity, size, color, lifetime })
        }
    }
}