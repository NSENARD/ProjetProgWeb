// scripts/ui/in-game/HUD.js

// Architecture conçue par Baha Zlitni.
// Implémentation réalisée par Selim Boudehane. 
// Relu par Senard Noé.
class HUD {
    static FPS = 24
    static INTERVAL = 1000/HUD.FPS

    static COMMON_STATS = {
        "damage": { percentage: false, decimals: 1 },
        "power": { percentage: false, decimals: 1 },
        "attack-speed": { percentage: false, decimals: 2 },
        "armor": { percentage: false, decimals: 0 },
        "magic-resist": { percentage: false, decimals: 0 },
        "ability-haste": { percentage: false, decimals: 0 },
        "critical-chance": { percentage: true, decimals: 0 },
        "speed": { percentage: false, decimals: 0 },
    }
    
    static RESSOURCES = ["hp", "mana", "xp"]

    static formatFPS(fps){ return `FPS: ${fps ?? 0}` }
    static formatTimeScale(timeScale){ return `x${format(timeScale, 2)}` }

    constructor(game){
        this._game = game
        this._root = document.getElementById("player-hud")
        this._lastUpdateTime = 0
        this._effectsElements = new Map()
        this._hotkeysUpdate = false

        this._showDebug = false

        this.bindDom()
        this.bindEvents()
    }

    get events(){ return this._game.events }
    get player(){ return this._game.player }
    get fps(){ return this._game.fps }

    show(){ 
        this._root.hidden = false 
        // Initialiser les valeurs mises à jour par les événements avant le premier événement de la partie.
        this.waveLevelCounter.innerText = `WAVE ${this._game.obstacleWaveSystem.level}`
        this.obstaclesDestroyedCounter.innerText = this.player.obstaclesDestroyed
        this.damageDealtCounter.innerText = Math.round(this.player.damageDealt)
        this.damageReceivedCounter.innerText = Math.round(this.player.damageReceived)
        this.updateLevel()
        this.update(true) 
    }
    hide(){ this._root.hidden = true }

    createEffectElement(id){
        const dom = document.createElement("div")
        const ttlBar = document.createElement("div")
        const progressBar = document.createElement("div")
        const imgContainer = document.createElement("div")
        const img = document.createElement("img")
        const tierSpan = document.createElement("span")

        img.src = `./assets/images/effects/${id}-effect.png`

        dom.setAttribute("class", "player-effect-container")
        ttlBar.setAttribute("class", "player-effect-ttl-bar")
        progressBar.setAttribute("class", "player-effect-ttl-bar-progress")
        tierSpan.setAttribute("class", "player-effect-tier-text")
        imgContainer.setAttribute("class", "player-effect-img-container")

        this._effectsElements.set(id, { dom, img, progressBar, tierSpan })

        ttlBar.appendChild(progressBar)
        imgContainer.appendChild(img)
        imgContainer.appendChild(tierSpan)
        dom.appendChild(ttlBar)
        dom.appendChild(imgContainer)
        this.effectsQueue.appendChild(dom)
    }

    removeEffectElement(id){
        const effect = this._effectsElements.get(id)
        if(!effect) return
        this._effectsElements.delete(id)
        effect.dom.remove()
    }

    bindDom(){
        // File des effets.
        this.effectsQueue = document.getElementById("player-effects-queue")
        this.effectsQueue.replaceChildren()

        // Statistiques générales.
        this.commonStatsLabels = {}
        for(const commonStat in HUD.COMMON_STATS){
            this.commonStatsLabels[commonStat] = document.getElementById(`player-${commonStat}-stat-label`)
        }

        // Ressources.
        this.ressources = {}
        for(const ressource of HUD.RESSOURCES){
            this.ressources[ressource] = {
                progressBar: document.getElementById(`player-${ressource}-bar-progress`),
                label: document.getElementById(`player-${ressource}-bar-label`),
            }
        }

        // Niveau.
        this.levelLabel = document.getElementById("player-level-label")

        // Barre de score en haut de l'écran.
        this.distanceTraveledCounter = document.getElementById("player-distance-traveled-counter")
        this.obstaclesDestroyedCounter = document.getElementById("player-obstacles-destroyed-counter")
        this.waveLevelCounter = document.getElementById("player-wave-level-counter")
        this.damageDealtCounter = document.getElementById("player-damage-dealt-counter")
        this.damageReceivedCounter = document.getElementById("player-damage-received-counter")
        
        // Compétences.
        this.playerQAbilityCounter = document.getElementById("player-q-ability-counter")
        this.playerEAbilityCounter = document.getElementById("player-e-ability-counter")
        this.playerRAbilityCounter = document.getElementById("player-r-ability-counter")

        this.playerQAbilityProgressLayer = document.getElementById("player-q-ability-progress-layer")
        this.playerEAbilityProgressLayer = document.getElementById("player-e-ability-progress-layer")
        this.playerRAbilityProgressLayer = document.getElementById("player-r-ability-progress-layer")

        this.playerRAbilityHotkeyLabel = document.getElementById("player-q-ability-hotkey-label")
        this.playerRAbilityHotkeyLabel = document.getElementById("player-e-ability-hotkey-label")
        this.playerRAbilityHotkeyLabel = document.getElementById("player-r-ability-hotkey-label")

        // Conteneur des informations de débogage
        this.debugInfoContainer = document.getElementById("debug-info-container")
        this.fpsCounterLabel = document.getElementById("fps-counter-label")
        this.timeScaleCounterLabel = document.getElementById("time-scale-counter-label")
    }

    bindEvents(){
        const events = this.events

        events.addEventListener("levelup", () => {
            this.updateLevel()
        })

        events.addEventListener("xp-gained", () => {
            this.updateXp()
        })

        events.addEventListener("player-died", () => {
            this.update(true)
        })

        events.addEventListener("wave-levelup", e => {
            this.waveLevelCounter.innerText = `WAVE ${e.detail.level}`
        })

        events.addEventListener("obstacle-destroyed", e => {
            this.obstaclesDestroyedCounter.innerText = e.detail.obstaclesDestroyed
        })

        events.addEventListener("damage-dealt", e => {
            this.damageDealtCounter.innerText = Math.round(e.detail.damageDealt)
        })

        events.addEventListener("damage-received", e => {
            this.damageReceivedCounter.innerText = Math.round(e.detail.damageReceived)
        })

        events.addEventListener("time-scale-updated", e => {
            this.timeScaleCounterLabel.innerText = HUD.formatTimeScale(e.detail.timeScale)
        })

        events.addEventListener("debug-mode-toggled", e => {
            console.log(e)
            this._showDebug = e.detail.showDebug
            this.debugInfoContainer.style.display = this._showDebug ? 'flex' : 'none'
            if(this._showDebug){
                this.timeScaleCounterLabel.innerText = HUD.formatTimeScale(e.detail.timeScale)
                this.fpsCounterLabel.innerText = HUD.formatFPS(null)
            }
        })

    }

    updateCommonStats(){
        const player = this.player

        for(const commonStat in HUD.COMMON_STATS){
            const config = HUD.COMMON_STATS[commonStat]
            const value = player.effectiveStats[kebabToCamel(commonStat)] ?? 0
            this.commonStatsLabels[commonStat].innerText = `${format(
                config.percentage ? value*100 : value, 
                config.decimals
            )}${config.percentage ? "%" : ""}`
        }
    }

    updateHP(){
        const player = this.player
        this.ressources.hp.progressBar.style.width = `${player.hpPercentage*100}%`
        this.ressources.hp.label.innerText = `${format(player.hp)} / ${format(player.effectiveStats.maxHp ?? 0)}`
    }

    updateMana(){
        const player = this.player
        this.ressources.mana.progressBar.style.width = `${player.manaPercentage*100}%`
        this.ressources.mana.label.innerText = `${format(player.mana)} / ${format(player.effectiveStats.maxMana ?? 0)}`
    }

    updateXp(){
        const player = this.player
        const { progressBar, label } = this.ressources.xp

        progressBar.style.width = `${player.xpProgress*100}%`

        label.textContent = player.isMaxLevel
            ? "MAX"
            : `${format(player.xp)} / ${format(player.requiredXP)}`
    }

    updateLevel(){
        this.levelLabel.innerText = this.player.level
        this.updateXp()
    }

    updateEffects(){
        const player = this.player

        // Créer les éléments d'affichage qui manquent pour les effets actifs.
        for(const effect of player.effects){
            if(effect.isExpired) continue

            if(!this._effectsElements.has(effect.id))
                this.createEffectElement(effect.id)
        }

        // Mettre à jour ou supprimer les éléments d'affichage des effets existants.
        for(const [id, element] of this._effectsElements){
            const effect = player.getEffect(id)

            if(!effect || effect.isExpired){
                this.removeEffectElement(id)
                continue
            }

            element.progressBar.style.width = `${effect.progress*100}%`
            element.tierSpan.innerText = effect.roman
            
            const color = effect.color
            element.tierSpan.style.color = color
            element.tierSpan.style.borderColor = color
        }
    }

    updateDistanceTraveled(){
        this.distanceTraveledCounter.innerText = Math.round(this.player.distanceTraveled)
    }

    updateAbilities(){
        const player = this._game.player

        // Compétence Q
        const remainingCooldownQ = player.remainingCooldownQ
        const cooldownProgressQ = 1 - player.cooldownProgressQ

        if(remainingCooldownQ <= 0){
            this.playerQAbilityCounter.style.display = "none"
            this.playerQAbilityProgressLayer.style.display = "none"
        }
        else {
            this.playerQAbilityCounter.style.display = "block"
            this.playerQAbilityProgressLayer.style.display = "block"

            this.playerQAbilityCounter.innerText =
                `${format(remainingCooldownQ/1000, remainingCooldownQ < 5000 ? 1 : 0)}`

            this.playerQAbilityProgressLayer.style.height = `${cooldownProgressQ * 100}%`
        }

        // Compétence E
        const remainingCooldownE = player.remainingCooldownE
        const cooldownProgressE = 1 - player.cooldownProgressE

        if(remainingCooldownE <= 0){
            this.playerEAbilityCounter.style.display = "none"
            this.playerEAbilityProgressLayer.style.display = "none"
        }
        else {
            this.playerEAbilityCounter.style.display = "block"
            this.playerEAbilityProgressLayer.style.display = "block"

            this.playerEAbilityCounter.innerText =
                `${format(remainingCooldownE/1000, remainingCooldownE < 5000 ? 1 : 0)}`

            this.playerEAbilityProgressLayer.style.height = `${cooldownProgressE * 100}%`
        }

        // Compétence R
        const remainingCooldownR = player.remainingCooldownR
        const cooldownProgressR = 1 - player.cooldownProgressR

        if(remainingCooldownR <= 0){
            this.playerRAbilityCounter.style.display = "none"
            this.playerRAbilityProgressLayer.style.display = "none"
        }
        else {
            this.playerRAbilityCounter.style.display = "block"
            this.playerRAbilityProgressLayer.style.display = "block"

            this.playerRAbilityCounter.innerText =
                `${format(remainingCooldownR/1000, remainingCooldownR < 5000 ? 1 : 0)}`

            this.playerRAbilityProgressLayer.style.height = `${cooldownProgressR * 100}%`
        }

        if(!this._hotkeysUpdate){
            this.playerRAbilityHotkeyLabel.innerText = keyCodeToChar(player.fireLeftRocketKey)
            this.playerRAbilityHotkeyLabel.innerText = keyCodeToChar(player.fireRightRocketKey)
            this.playerRAbilityHotkeyLabel.innerText = keyCodeToChar(player.ultimateKey)
            this._hotkeysUpdate = true
        }
    }

    updateDebug(){
        if(!this._showDebug) return
        this.fpsCounterLabel.innerText = HUD.formatFPS(this.fps)
    }
    
    update(force = false){
        const t = now()
        if (!force && t - this._lastUpdateTime < HUD.INTERVAL)
            return

        this._lastUpdateTime = t

        this.updateCommonStats()
        this.updateHP()
        this.updateMana()
        this.updateEffects()
        this.updateDistanceTraveled()
        this.updateAbilities()
        this.updateDebug()
    }
}
