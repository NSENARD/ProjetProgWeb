class Element {
    constructor(x,y,w,h,img){
        this.x=x;
        this.y=y;
        this.width=w;
        this.height=h;
        this.images=img;
    }
    setX(value){
        this.x=value
    }
    setY(value){
        this.y=value;
    }
    getX(){
        return this.x;
    }
    getY(){
        return this.y;
    }
}