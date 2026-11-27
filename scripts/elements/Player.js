class Player extends Element {
    constructor(x, y, width, height, velocity, skin, hotkeys){
        super(x, y, width, height);
        this.health = 1;
        this.skin = skin;
        this.velocity = velocity;
        this.hotkeys = hotkeys;
    }
    setHealth(value){
        this.health=value;
    }
    getHealth(){
        return this.health;
    }
    setSkin(value){
        this.skin=value;
    }
    getSkin(){
        return this.skin;
    }
    getVelocity(){
        return this.velocity;
    }
}