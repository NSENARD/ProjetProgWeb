// scripts/ui/containers/SettingsContainer.js

// Écrit à la main par Selim Boudehane
class SettingsContainer extends Container {
    constructor(){
        super("settings")
        const backButton = document.getElementById("settings-container.go-back-button")
        backButton.addEventListener("click", () => this.goBack())
    }
}
