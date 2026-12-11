class Game {
    static FPS = 60;
    static REFERENCE_WIDTH = 800;
    static REFERENCE_HEIGHT = 600;

    static REFERENCE_PLAYER_WIDTH = 40;
    static REFERENCE_PLAYER_HEIGHT = 40;
    static REFERENCE_OBSTACLE_WIDTH = 60
    static REFERENCE_OBSTACLE_HEIGHT = 60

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
        this.canvas = null;
        this.ctx = null;
        this.player = null;
        this.backgroundImage = null;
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

        this.canvas = document.getElementById("main-canvas");
        this.ctx = this.canvas.getContext("2d");
        this.ctx.imageSmoothingEnabled = false;


        this.player = Game.createDefaultPlayer();
        this.backgroundImage = new Image();
        this.backgroundImage.src = "/images/backgrounds/game/background-1.jpg";


        document.addEventListener("keydown", (event) => this.keysPressed[event.key] = true );
        document.addEventListener("keyup", (event) => this.keysPressed[event.key] = false );

        setInterval(() => {
            this.update();
            this.render();
        }, 1000 / Game.FPS);
    }

    pauseGame() {
        this.isRunning = false;
        // Display pause menu or perform any other necessary actions
    }

    endGame() {
        this.isRunning = false;
        // Display game over screen or perform any other necessary actions
    }

    update() {
        // Update game state
        const now = new Date().getTime();
        const dt = now - this.time;
        this.time = now;

        if(this.time%this.meteoriteFrequency==0){
            const w = Game.REFERENCE_OBSTACLE_WIDTH*(0.25 + 0.75*Math.random());
            this.createObstacle(
                REFERENCE_WIDTH*Math.random(),
                0,
                w,
                w
            );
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
                movement = [movement[0]*dt, movement[1]*dt];
                this.player.setX(this.player.getX() + movement[0]);
                this.player.setY(this.player.getY() + movement[1]);

            }
        }

    }

    render() {
        this.ctx.clearRect(0, 0, Game.REFERENCE_WIDTH, Game.REFERENCE_HEIGHT);
        this.ctx.drawImage(this.backgroundImage, 0, 0, this.canvas.width, this.canvas.height);

        // Render player and obstacles
    }
}