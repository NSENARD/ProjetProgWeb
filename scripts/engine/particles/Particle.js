// scripts/engine/particles/Particle.js

// Écrit à la main par Baha Zlitni et Senard Noé
class Particle {

    constructor({x, y, t, size, velocity, lifetime, color }){
        this._lifetime = lifetime
        this._ttl = Math.max(0, lifetime - t)
        this._initialX = x
        this._initialY = y
        this._velocity = velocity
        this._size = size
        this._color = color
    }

    get x(){ return this._initialX + this._velocity[0]*this.d }
    get y(){ return this._initialY + this._velocity[1]*this.d }
    get width(){ return this._size }
    get height(){ return this._size }
    get position(){
        const d = this.d
        return {
            x: this._initialX + this._velocity[0]*d, 
            y: this._initialY + this._velocity[1]*d 
        }
    }
    get t(){ return this._lifetime - this._ttl }
    get d(){ return (this.t/1000)*(3 + this.alpha)/4; }
    get size(){ return this._size*this.alpha }
    get vector(){ return [...this._vector] }
    get ttl(){ return this._ttl }
    get progress(){ return this.t/this._lifetime }
    get lifetime(){ return this._lifetime }
    get isExpired(){ return this._ttl <= 0 }
    get color(){ return this._color }
    get alpha(){ return 1 - this.progress**3 }
    get velocity(){ 
        const a = this.alpha
        return [this._velocity[0]*a, this._velocity[1]*a]  
    }
    get speed(){ return this.alpha*Math.hypot(this._velocity[0], this._velocity[1]) }

    get boundingRect(){
        const { x, y } = this.position
        const w = this.width
        const h = this.height
        return { 
            x: Math.round(x - w/2), 
            y: Math.round(y - h/2), 
            width: Math.round(w), 
            height: Math.round(h) 
        }
    }

    update(dt){
        if(this.isExpired) return;
        this._ttl -= Math.min(dt, this._ttl);
    }

    render(ctx){
        if(this.isExpired) return

        const d = this.d
        const x = this._initialX + this._velocity[0]*d
        const y = this._initialY + this._velocity[1]*d
        const size = this.size
        ctx.fillStyle = this.color
        ctx.fillRect(Math.round(x - size/2), Math.round(y - size/2), size, size)
    }
}
