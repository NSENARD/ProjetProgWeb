// scripts/engine/sprites/Sprite.js

// Handmade
class Sprite {
    constructor(id, src) {
        this._id = id
        this._image = new Image()
        this.image.src = src
    }
    
    get id(){ return this._id }
    get image(){ return this._image }
}