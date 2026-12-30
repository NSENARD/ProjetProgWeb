// scripts/ui/containers/MainContainer.js

// Écrit à la main par Selim Boudehane
class MainContainer extends Container {
    constructor(){
        super("main")
        this._playButton = document.getElementById("main-container.play-button")
        this._settingsButton = document.getElementById("main-container.settings-button")
        this._skinsButton = document.getElementById("main-container.skins-button")
        this._bindEvents()
    }

    _bindEvents(){
        this._playButton.addEventListener("click", () => this.navigateToGame())
        this._settingsButton.addEventListener("click", () => this.navigateToSettings())
        this._skinsButton.addEventListener("click", () => this.navigateToSkins())
    }

    navigateToGame(){ this.navigateTo("game") }
    navigateToSettings(){ this.navigateTo("settings") }
    navigateToSkins(){ this.navigateTo("skins") }
}
