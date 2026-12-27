// scripts/ui/containers/GameContainer.js

// Écrit à la main par Selim Boudehane
class GameContainer extends Container {
    constructor(){
        super("game")
        this._game = null
        const mainMenuButton = document.getElementById("game-dialog-main-container-button")
        mainMenuButton.addEventListener("click", () => this.manager.goto(0))
    }

    get settings(){ 
        if(this._manager) return this._manager.settings
        return ContainerManager.defaultSettings()
    }

    _load(){
        this._game = new Game(this.settings)
        this._game.start()
    }

    _clear(){
        this._game?.clear()
        this._game = null
    }
}
