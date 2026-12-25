// scripts/engine/particles/TrailEmitter.js

// Handmade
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
        if(dt <= 0 || this.source.isRemoved) return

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

            // Temporal interpolation.
            const t = 1000*this._accumulator/frequency

            // Spatial interpolation.
            const l = 1 - t/dt
            const x = current.x*l + (1 - l)*previous.x
            const y = current.y*l + (1 - l)*previous.y

            this.emit(x, y, t, props, spawn)
        }
    }

    emit(x, y, t, props, spawn){
        const lifetime = U(...props.lifetime)

        // Important optimization: Do not treat particles that have already died.
        if(t >= lifetime) return

        const [vx, vy] = this.source.velocity

        // Gaussian angular deviation.
        // We were using U(-props.spread/2, props.spread/2) here!
        const delta = N(0, props.spread/2) 

        // Relative exhaust velocity.
        const angle = this.source.angle - Math.PI/2 + (props.angleOffset ?? 0)
        const u = U(...props.exhaustSpeed)

        // Composition of velocities.
        const velocity = [
            vx - u*Math.cos(angle + delta),
            vy - u*Math.sin(angle + delta)
        ]

        const size = Math.floor(U(props.size[0], props.size[1] + 1))
        const color = randomItem(ParticlePalette[props.color])

        spawn({ x, y, t, velocity, size, color, lifetime })
    }
}
