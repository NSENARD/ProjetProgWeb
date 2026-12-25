// scripts/engine/particles/ExplosionEmitter.js

class ExplosionEmitter {

    // Generate preferential emission directions.
    static generateJets(props){
        const jets = []

        const count = Math.floor(
            U(props.count[0], props.count[1] + 1)
        )

        for(let i = 0; i < count; i++){
            jets.push({
                angle: U(0, 2*Math.PI),
                sigma: U(...props.sigma),
                weight: U(...props.weight)
            })
        }

        return jets
    }

    // Select a random jet using a weighted distribution.
    static randomJet(jets){
        let totalWeight = 0

        for(const jet of jets)
            totalWeight += jet.weight

        let r = U(0, totalWeight)

        for(const jet of jets){
            r -= jet.weight

            if(r < 0) return jet
        }

        return jets[jets.length - 1]
    }

    // Mixture of uniform and Gaussian angular distributions.
    static randomAngle(jets, probability){
        if(jets.length > 0 && Math.random() < probability){
            const jet = ExplosionEmitter.randomJet(jets)

            return N(jet.angle, jet.sigma)
        }

        return U(0, 2*Math.PI)
    }

    // Radial distribution and size-dependent velocity.
    static randomSpeed(props, size){
        const [min, max] = props.speed

        const speedExponent = props.speedExponent ?? 1
        const sizeExponent = props.sizeExponent ?? 0
        const referenceSize = props.referenceSize ?? 1

        const speed = min + (max - min)*Math.random()**speedExponent

        return speed*(referenceSize/size)**sizeExponent
    }

    // Generate a single particle.
    static emit(x, y, props, jets, spawn){
        const size = Math.floor(
            U(props.size[0], props.size[1] + 1)
        )

        const lifetime = U(...props.lifetime)
        const color = randomItem(ParticlePalette[props.color])

        const angle = ExplosionEmitter.randomAngle(
            jets,
            props.jetProbability ?? 0
        )

        const speed = ExplosionEmitter.randomSpeed(props, size)

        const velocity = [
            speed*Math.cos(angle),
            speed*Math.sin(angle)
        ]

        spawn({
            x,
            y,
            t: 0,
            velocity,
            size,
            color,
            lifetime
        })
    }

    // Generate all particle populations instantaneously.
    static explode({ x, y, props }, spawn){
        const jets = props.jets
            ? ExplosionEmitter.generateJets(props.jets)
            : []

        for(const layer of props.layers){
            for(let i = 0; i < layer.count; i++){
                ExplosionEmitter.emit(x, y, layer, jets, spawn)
            }
        }
    }
}