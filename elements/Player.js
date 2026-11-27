class Player extends Elements{
    constructor(skin){
        super(Elements);
        this.health=1;
        this.skin=skin;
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
}