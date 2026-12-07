class Game {
    static FPS = 60;
    static REFERENCE_WIDTH = 800;
    static REFERENCE_HEIGHT = 600;

    static REFERENCE_PLAYER_WIDTH = 40;
    static REFERENCE_PLAYER_HEIGHT = 40;
    static REFERENCE_OBSTACLE_WIDTH=60
    static REFERENCE_OBSTACLE_HEIGHT=60

    static DEFAULT_PLAYER_VELOCITY = 10;
    static DEFAULT_PLAYER_SKIN = "/skins/player/skin1.png";
    static DEFAULT_FALLING_VELOCITY=3
    static DEFAULT_HOTKEYS = {
        moveUp: "ArrowUp",
        moveDown: "ArrowDown",
        moveLeft: "ArrowLeft",
        moveRight: "ArrowRight"
    }


    static createDefaultPlayer() {
        return new Player(
            0.5 * Game.REFERENCE_PLAYER_WIDTH,
            0.75 * Game.REFERENCE_PLAYER_HEIGHT,
            Game.REFERENCE_PLAYER_WIDTH, 
            Game.REFERENCE_PLAYER_HEIGHT, 
            Game.DEFAULT_PLAYER_VELOCITY, 
            Game.DEFAULT_PLAYER_SKIN, 
            Game.DEFAULT_HOTKEYS
        );
    }

    constructor() {
        this.canvas = document.getElementById("canvas");
        this.ctx = this.canvas.getContext("2d");
        this.player = Game.createDefaultPlayer();
        this.obstacles = [];
        this.isRunning = false;
        this.keysPressed = {};
        this.time=0;
        this.meteoriteFrequency=120;
    }

    createObstacle(x, y, width, height, img) {
        const obstacle = new Obstacle(x, y, width, height, img);
        this.obstacles.push(obstacle);
    }

    startGame(){
        this.isRunning = true;

        document.addEventListener("keydown", (event) => this.keysPressed[event.key] = true );
        document.addEventListener("keyup", (event) => this.keysPressed[event.key] = false );

        setInterval(() => {
            this.update();
            this.render();
        }, 1000 / Game.FPS);
    }

    update() {
        // Update game state
        this.time+=1;
        if(this.time%this.meteoriteFrequency==0){
            this.createObstacle(REFERENCE_WIDTH*Math.random(),0,REFERENCE_OBSTACLE_WIDTH,REFERENCE_OBSTACLE_HEIGHT);
        }
        for (obstacle in this.obstacles){
            obstacle.setY(obstacle.getY()-DEFAULT_FALLING_VELOCITY);
        }
        for (let key in this.keysPressed) {
            if (this.keysPressed[key]) {
                const movement = [0, 0];
                if (key === this.player.hotkeys.moveUp) {
                    movement[1] = -this.player.getVelocity();
                }
                if (key === this.player.hotkeys.moveDown) {
                    movement[1] = this.player.getVelocity();
                }
                if (key === this.player.hotkeys.moveLeft) {
                    movement[0] = -this.player.getVelocity();
                }
                if (key === this.player.hotkeys.moveRight) {
                    movement[0] = this.player.getVelocity();
                }
                const normMovement = Math.sqrt(movement[0] ** 2 + movement[1] ** 2);
                if(normMovement > 0){
                    movement[0] /= normMovement;
                    movement[1] /= normMovement;
                }
                movement = [movement[0]/Game.FPS, movement[1]/Game.FPS];
                this.player.setX(this.player.getX() + movement[0]);
                this.player.setY(this.player.getY() + movement[1]);

            }
        }

    }

    render() {
        this.ctx.clearRect(0, 0, Game.REFERENCE_WIDTH, Game.REFERENCE_HEIGHT);
        
        // Render player and obstacles
        
    }
}