// scripts/ui/containers/Container.js

// Écrit à la main par Selim Boudehane
class Container {
    static id(path){ 
        if(!path) return null
        return `${path}-container`
    }

    constructor(path){
        this._path = path
        this._html = document.getElementById(this.id)
        this._manager = null
    }

    get id(){ return Container.id(this.path) }
    get manager(){ return this._manager }
    get path(){ return this._path }

    set manager(manager){ 
        if(!(manager instanceof ContainerManager)) return
        this._manager = manager 
    }

    _bindEvents(){}
    _load(){}
    _clear(){}

    show(){
        if(!this._html) return
        this._load()
        this._html.hidden = false 
    }
    hide(){
        if(!this._html) return
        this._clear()
        this._html.hidden = true
    }

    appendChild(child){
        if(!this._html || !child) return false
        this._html.appendChild(child)
        return true
    }

    goBack(){ if(this._manager) this._manager.goBack() }
    goNext(){ if(this._manager) this._manager.goNext() }
    navigateTo(path){ if(this._manager) this._manager.navigateTo(path) }
}