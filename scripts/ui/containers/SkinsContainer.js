// scripts/ui/containers/SkinsContainer.js

// Écrit à la main par Selim Boudehane
class SkinsContainer extends Container {
    static SKINS = ["interceptor", "phantom", "crescent", "gunship"]

    static generateSkinElementId(skin){
        if(!SkinsContainer.SKINS.includes(skin)) return null
        return `skins-container-skin-container-${skin}`
    }

    constructor(){
        super("skins")
        this.grid = document.getElementById("skins-container-grid")
        this.skinPreview = document.getElementById("skins-container-skin-preview-img")
        this.goBackButton = document.getElementById("skins-container.go-back-button")

        this._skinsContainers = []
        this._bindEvents()
    }

    _load(){
        this._skinsContainers = []

        for(const skin of SkinsContainer.SKINS){
            const id = SkinsContainer.generateSkinElementId(skin)
            if(!id) continue

            // Enregistrer l'élément.
            const skinContainer = document.createElement("button")
            skinContainer.setAttribute("class", "skins-container-skin-container")
            skinContainer.setAttribute("id", id)
            this._skinsContainers.push(skinContainer)

            // Charger l'image.
            const skinImg = document.createElement("img")
            skinImg.src = `./assets/images/player/${skin}/full-health.png`
            skinImg.alt = skin

            // Insérer l'élément dans la grille.
            skinContainer.appendChild(skinImg)
            this.grid.appendChild(skinContainer)

            // Gestion des événements
            skinContainer.addEventListener("click", () => this.selectSkin(skin))
        }
        this.selectSkin(this.manager.settings.player.skin)
    }

    _clear(){
        this._skinsContainers.length = 0
        this.grid.replaceChildren() // Proposé par ChatGPT
    }

    _bindEvents(){
        this.goBackButton.addEventListener("click", () => this.goBack())
    }

    selectSkin(skin){
        if(!SkinsContainer.SKINS.includes(skin)) return
        this.manager.settings.player.skin = skin
        this.skinPreview.src = `./assets/images/player/${skin}/full-health.png`
        this.skinPreview.alt = skin
        const id = SkinsContainer.generateSkinElementId(skin)

        for(const skinContainer of this._skinsContainers)
            skinContainer.setAttribute("selected", skinContainer.id === id)
    }
}

