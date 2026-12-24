// scripts/engine/entities/Entity.js

class Entity extends GameObject {
    static detectCollision(entityA, entityB) {
        if (!entityA.canCollideWith(entityB) || !entityB.canCollideWith(entityA)) return false;
        return detectCollision(entityA.hitbox, entityB.hitbox);
    }

    constructor({ id, x, y, width, height, vector, baseStats, baseTags, hitbox, shape }){
        super({ id, baseStats: { size: 1, ...baseStats }, baseTags });
        this._hitboxRect = hitbox;
        this._shape = shape;
        this._x = x;
        this._y = y;
        this._baseWidth = width;
        this._baseHeight = height;
        this.vector = vector;
    }

    canCollideWith(entity){
        return this !== entity && !this.isGhosted && !entity.isGhosted;
    }

    set x(value){ this._x = value; }
    set y(value){ this._y = value; }
    set vector(vector) {
        const [vx, vy] = vector;
        this._vector = [vx, vy];
        this._angle = vx === 0 && vy === 0 ? 0 : Math.atan2(vy, vx) + Math.PI/2;
    }

    // Calculate through the effect then bake the attribute.
    get x(){ return this._x; }
    get y(){ return this._y; }
    get position(){ return { x: this.x, y: this.y }; }
    get size(){ return this.effectiveStats.size ?? 1; }
    get width(){ return this._baseWidth*this.size; }
    get height(){ return this._baseHeight*this.size; }
    get radius(){ return Math.min(this.width, this.height)/2; }

    // Independent of effects.
    get vector(){ return [ ...this._vector]; }
    get angle(){ return this._angle; }
    get shape(){ return this._shape; }
    get hitbox(){
        const w = this.width;
        const h = this.height;
        const hitbox = this._hitboxRect ?? {
            x: 0,
            y: 0,
            width: 1,
            height: 1
        };

        return {
            shape: this.shape,
            x: this.x + hitbox.x*w,
            y: this.y + hitbox.y*h,
            width: w*hitbox.width,
            height: h*hitbox.height,
            angle: this.angle
        };
    }

    get boundingRect(){
        const w = this.width;
        const h = this.height;
        return { x: this.x - w/2, y: this.y - h/2, width: w, height: h };
    }
}