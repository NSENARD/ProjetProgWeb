// scripts/engine/effects/EffectMap.js

// Écrit à la main par Baha Zlitni
class EffectMap {
    constructor(){
        this._map = new Map()
    }

    has(id, tier = null){
        return this.get(id, tier) !== null
    }

    set(id, effect){
        const arr = this._map.get(id)
        if(!arr){
            this._map.set(id, [effect])
            return
        }

        const index = arr.findIndex(current => current.tier === effect.tier)
        if(index !== -1) arr[index] = effect
        else {
            arr.push(effect)
            arr.sort((a, b) => b.tier - a.tier)
        }
    }

    delete(id){
        return this._map.delete(id)
    }

    remove(effect){
        const id = effect.id
        const arr = this._map.get(id)
        if(!arr) return false
        const index = arr.indexOf(effect)
        if(index === -1) return false
        arr.splice(index, 1)
        if(arr.length === 0) this.delete(id)
        return true
    }

    hasTag(tag){
        for(const id of this._map.keys()){
            if(this.get(id)?.hasTag(tag)) return true
        }
        return false
    }

    get(id, tier = null){
        const arr = this._map.get(id)
        if(!arr) return null
        return arr.find(effect => !effect.isExpired && (tier == null || effect.tier === tier)) ?? null
    }

    values(){
        const arr = []
        for(const id of this._map.keys()){
            const effectiveEffect = this.get(id)
            if(!effectiveEffect) continue
            arr.push(effectiveEffect)
        }
        return arr
    }

    update(dt){
        let expired = false
        for(const [id, arr] of this._map){
            for(let i = arr.length - 1; i >= 0; i--){
                const effect = arr[i]
                effect.update(dt)
                if(!effect.isExpired) continue
                arr.splice(i, 1)
                expired = true
            }
            if(arr.length === 0) this.delete(id)
        }
        return expired
    }
}
