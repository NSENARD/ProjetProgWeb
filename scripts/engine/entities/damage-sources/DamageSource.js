// scripts/engine/damage-sources/DamageSource.js

class DamageSource extends GameObject {
    constructor({ id, parent, x, y, angle = 0, baseStats = {} }) {
        super({ id, baseStats });

        if(!(parent instanceof ArmedEntity))
            throw Error("Invalid parent: Must be an instance of ArmedEntity.")

        this._parent = parent;
        this._x = x;
        this._y = y;
        this._relativeAngle = angle;
    }

    get parent(){ return this._parent; }

    // Transform
    get relativeX(){ return this._x; }
    get relativeY(){ return this._y; }
    get relativePosition(){ return { x: this._x, y: this._y }; }
    get relativeAngle(){ return this._relativeAngle; }
    set relativePosition(position){ this._x = position.x; this._y = position.y; }
    set relativeAngle(angle){ this._relativeAngle = angle; }

    get x(){ return this.position.x; }
    get y(){ return this.position.y; }
    get position(){
        const parent = this.parent;
        const dx = (this.relativeX - 0.5)*parent.width;
        const dy = (this.relativeY - 0.5)*parent.height;
        const cos = Math.cos(parent.angle);
        const sin = Math.sin(parent.angle);

        return {
            x: parent.x + dx*cos - dy*sin,
            y: parent.y + dx*sin + dy*cos
        };
    }
    get angle(){ return this.parent.angle + this.relativeAngle - Math.PI/2; }
    get vector() {
        const angle = this.angle;
        return [ Math.cos(angle), Math.sin(angle) ];
    }

    // Attack permissions
    get canAttack() {
        return this.parent.canAttack
            && !this.isStunned
            && !this.isSuppressed
            && !this.isDisarmed;
    }

    get canCast() {
        return this.parent.canCast
            && !this.isStunned
            && !this.isSuppressed
            && !this.isSilenced;
    }
}