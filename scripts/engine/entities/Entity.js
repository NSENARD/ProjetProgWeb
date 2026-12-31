// scripts/engine/entities/Entity.js

// Écrit à la main par Baha Zlitni et Senard Noé
class Entity extends GameObject {
    static detectCollision(entityA, entityB){
        if (!entityA.canCollideWith(entityB) || !entityB.canCollideWith(entityA)) return false
        return detectCollision(entityA.hitbox, entityB.hitbox)
    }

    constructor({ id, x, y, width, height, vector, baseStats, baseTags, hitbox, shape, spriteSrc = null }){
        super({ id, baseStats: { size: 1, ...baseStats }, baseTags })
        this._hitboxRect = hitbox
        this._shape = shape
        this._x = x
        this._y = y
        this._baseWidth = width
        this._baseHeight = height
        this.vector = vector
        this._age = 0
        this._emitters = []

        this._sprite = null
        this.spriteSrc = spriteSrc
    }

    canCollideWith(entity){
        return this !== entity && this.isActive && entity.isActive && !this.isGhosted && !entity.isGhosted
    }

    set x(value){ this._x = value }
    set y(value){ this._y = value }
    set vector([dx, dy]){
        const length = Math.hypot(dx, dy)
        this._vector = length === 0 ? [0, 0] : [dx/length, dy/length]
        this._angle = length === 0 ? 0 : Math.atan2(dy, dx) + Math.PI/2
    }

    // Calculer la valeur de l'attribut en tenant compte des effets, puis la mémoriser.
    get x(){ return this._x }
    get y(){ return this._y }
    get position(){ return { x: this.x, y: this.y } }
    get size(){ return this.effectiveStats.size ?? 1 }
    get width(){ return this._baseWidth*this.size }
    get height(){ return this._baseHeight*this.size }
    get radius(){ return Math.min(this.width, this.height)/2 }
    get emitters(){ return this._emitters }

    get spriteSrc(){ return this._sprite ? this._sprite.src : null }
    set spriteSrc(src){
        if(src === this.spriteSrc) return
        if(!src) this._sprite = null
        else {
            this._sprite ??= new Image()
            this._sprite.src = `./assets/images/${src}.png`
        }
    }
    get sprite(){ return this._sprite }

    get onDestructionConfig(){ return null }
    get onImpactConfig(){ return null }
    get trailProps(){ return null }

    // La vitesse reste accessible au HUD même lorsque l'entité est immobile.
    get speed(){
        if(this._vector[0] === 0 && this._vector[1] === 0) return 0
        return Math.max(0, this.effectiveStats.speed ?? 0)
    }
    get velocity(){
        const speed = this.speed
        return [this._vector[0]*speed, this._vector[1]*speed]
    }

    // Indépendant des effets.
    get vector(){ return [ ...this._vector] }
    get angle(){ return this._angle }

    // Les coordonnées du sprite vont de (0, 0) en haut à gauche à (1, 1) en bas à droite.
    localToWorld(x, y){
        const dx = (x - 0.5)*this.width
        const dy = (y - 0.5)*this.height

        // Le sprite pointe vers le haut. On ajoute donc π/2 à l'angle de déplacement pour obtenir sa rotation.
        // L'angle d'un sprite immobile est nul.
        const [vx, vy] = this._vector
        const cos = vx === 0 && vy === 0 ? 1 : -vy
        const sin = vx
        return {
            x: this.x + dx*cos - dy*sin,
            y: this.y + dx*sin + dy*cos
        }
    }

    get shape(){ return this._shape }
    get hitbox(){
        const w = this.width
        const h = this.height
        const hitbox = this._hitboxRect ?? {
            x: 0,
            y: 0,
            width: 1,
            height: 1
        }

        return {
            shape: this.shape,
            x: this.x + hitbox.x*w,
            y: this.y + hitbox.y*h,
            width: w*hitbox.width,
            height: h*hitbox.height,
            angle: this.angle
        }
    }

    get boundingRect(){
        const w = this.width
        const h = this.height
        return { 
            x: Math.round(this.x - w/2), 
            y: Math.round(this.y - h/2), 
            width: Math.round(w), height: 
            Math.round(h) 
        }
    }

    // Temps de simulation écoulé en millisecondes, compte tenu des pauses et du facteur de vitesse du jeu.
    get age(){ return this._age }
    updateActive(dt){
        super.updateActive(dt)
        this._age += dt
    }
}
