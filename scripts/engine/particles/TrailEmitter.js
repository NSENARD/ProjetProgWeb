// scripts/engine/particles/TrailEmitter.js

// Écrit à la main par Baha Zlitni
class TrailEmitter {

    static size(min, max, scale){
        const factor = clamp(0, scale, 2.5)
        return [Math.max(1, Math.round(min*factor)), Math.max(1, Math.round(max*factor))]
    }

    constructor({ source, x = 0.5, y = 0.5, propsGetter = null }){
        this._source = source
        this._relativeX = x
        this._relativeY = y

        this._accumulator = 0

        this._previousPosition = this.position
        this._propsGetter = propsGetter
    }

    get source(){ return this._source }
    get props(){ return this._propsGetter?.() }

    get position(){
        return this.source.localToWorld(this._relativeX, this._relativeY)
    }

    update(dt, spawn){
        if(dt <= 0 || !this.source.isActive) return

        const previous = this._previousPosition
        const current = this.position
        this._previousPosition = current

        const props = this.props
        if(!props) return

        const frequency = props.frequency
        if(frequency <= 0) return

        this._accumulator += dt*frequency/1000

        while(this._accumulator >= 1){
            this._accumulator -= 1

            // Interpolation temporelle.
            const t = 1000*this._accumulator/frequency

            // Interpolation spatiale.
            const l = 1 - t/dt
            const x = current.x*l + (1 - l)*previous.x
            const y = current.y*l + (1 - l)*previous.y

            this.emit(x, y, t, props, spawn)
        }
    }

    emit(x, y, t, props, spawn){
        const lifetime = U(...props.lifetime)

        // Pour optimiser les performances, ignorer les particules dont la durée de vie est déjà écoulée.
        if(t >= lifetime) return

        const [vx, vy] = this.source.velocity

        // Écart angulaire suivant une loi normale.
        // Nous utilisions auparavant U(-props.spread/2, props.spread/2) ici !
        const delta = N(0, props.spread/2) 

        // Vitesse d'éjection relative.
        const angle = this.source.angle - Math.PI/2 + (props.angleOffset ?? 0)
        const u = U(...props.exhaustSpeed)

        // Composition des vitesses.
        const velocity = [
            vx - u*Math.cos(angle + delta),
            vy - u*Math.sin(angle + delta)
        ]

        const size = Math.floor(U(props.size[0], props.size[1] + 1))
        const color = Uitem(ParticlePalette[props.color])

        spawn({ x, y, t, velocity, size, color, lifetime })
    }
}
