// scripts/ui/containers/ContainerManager.js

// Écrit à la main par Selim Boudehane
class ContainerManager {

    static defaultSettings(){
        return {
            player: {
                skin: "interceptor"
            }
        }
    }

    constructor(){
        this._index = 0
        this._navigation = ["main"]
        this._containers = []
        this._settings = ContainerManager.defaultSettings()
        this._menuMusic = document.getElementById("music")

        this.addContainer(new MainContainer())
        this.addContainer(new SkinsContainer())
        this.addContainer(new SettingsContainer())
        this.addContainer(new GameContainer())
        this.updateMenuMusic()
    }

    updateMenuMusic = () => {
        document.removeEventListener("click", this.updateMenuMusic)
        document.removeEventListener("keydown", this.updateMenuMusic)

        if(this.path === "game"){
            this._menuMusic.pause()
            return
        }
        if(!this._menuMusic.paused) return

        this._menuMusic.play().catch(error => {
            // Certains navigateurs exigent une première interaction avant la lecture.
            if(error.name === "NotAllowedError"){
                document.addEventListener("click", this.updateMenuMusic)
                document.addEventListener("keydown", this.updateMenuMusic)
            }
            else if(error.name !== "AbortError") console.warn(error)
        })
    }

    addContainer(container){
        if(!(container instanceof Container)) return
        this._containers.push(container)
        container.manager = this
        if(container.path === this.path) container.show()
        else container.hide()
    }

    get path(){ return this._navigation[this._index] }
    get settings(){ return this._settings }

    goNext(){ this.goto(this._index + 1) }
    goBack(){ this.goto(this._index - 1) }

    goto(index){
        if(index < 0 || index >= this._navigation.length || index === this._index) return
        const next = this._containers.find(container => container.path === this._navigation[index])
        if(!next) return
        const current = this._containers.find(container => container.path === this.path)

        current?.hide()
        this._index = index
        this.updateMenuMusic()
        next.show()
    }

    navigateTo(path){
        if(path === this.path || !this._containers.some(container => container.path === path)) return

        // Après un retour en arrière, supprimer la suite de l'historique uniquement si l'on choisit une nouvelle destination.
        this._navigation.length = this._index + 1
        this._navigation.push(path)
        this.goNext()
    }
}
