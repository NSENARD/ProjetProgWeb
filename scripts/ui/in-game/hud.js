class HUD {
    static FPS = 24;
    static INTERVAL = 1000/HUD.FPS;

    static COMMON_STATS = {
        "damage": {
            percentage: false,
            camelCasedName: "damage",
            decimals: 1,
            default: 0,
        },
        "power": {
            percentage: false,
            camelCasedName: "power",
            decimals: 1,
            default: 0,
        },
        "attack-speed": {
            percentage: false,
            camelCasedName: "attackSpeed",
            decimals: 2,
            default: 0,
        },
        "armor": {
            percentage: false,
            camelCasedName: "armor",
            decimals: 0,
            default: 0,
        },
        "magic-resist": {
            percentage: false,
            camelCasedName: "magicResist",
            decimals: 0,
            default: 0,
        },
        "ability-haste": {
            percentage: false,
            camelCasedName: "abilityHaste",
            decimals: 0,
            default: 0,
        },
        "critical-chance": {
            percentage: true,
            camelCasedName: "criticalChance",
            decimals: 0,
            default: 0,
        },
        "velocity": {
            percentage: false,
            camelCasedName: "velocity",
            decimals: 0,
            default: 0,
        },
    };
    
    static RESSOURCES = ["hp", "mana", "xp"];

    constructor(game){
        this.game = game;
        this.root = document.getElementById("player-hud");

        this.lastUpdateTime = 0;

        this.effectsElements = new Map();

        this.hotkeysUpdate = false;

        this.bindDom();
        this.bindEvents();
    }

    get events(){ return this.game.events; }
    get player() { return this.game.player; }


    show(){ this.root.hidden = false; this.update(true); }
    hide(){ this.root.hidden = true; }


    createEffectElement(id){
        const dom = document.createElement("div");
        const ttlBar = document.createElement("div");
        const progressBar = document.createElement("div");
        const img = document.createElement("img");

        img.src = `./assets/images/effects/${id}-effect.png`;

        dom.setAttribute("class", "player-effect-container");
        ttlBar.setAttribute("class", "player-effect-ttl-bar");
        img.setAttribute("class", "player-effect-img");
        progressBar.setAttribute("class", "player-effect-ttl-bar-progress")

        this.effectsElements.set(id, { dom, progressBar });

        ttlBar.appendChild(progressBar);
        dom.appendChild(ttlBar);
        dom.appendChild(img);
        this.effectsQueue.appendChild(dom);
    }

    removeEffectElement(id){
        const effect = this.effectsElements.get(id);
        if(!effect) return;
        this.effectsElements.delete(id);
        effect.dom.remove();
    }

    bindDom(){
        // Effects queue.
        this.effectsQueue = document.getElementById("player-effects-queue");

        // Common stats.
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

        // Level.
        this.levelLabel = document.getElementById("player-level-label");

        // Top score bar.
        this.distanceTraveledCounter = document.getElementById("player-distance-traveled-counter");
        this.obstaclesDestroyedCounter = document.getElementById("player-obstacles-destroyed-counter");
        this.waveLevelCounter = document.getElementById("player-wave-level-counter");
        this.damageDealtCounter = document.getElementById("player-damage-dealt-counter");
        this.damageReceivedCounter = document.getElementById("player-damage-received-counter");
        
        // Abilities.
        this.playerQAbilityCounter = document.getElementById("player-q-ability-counter");
        this.playerEAbilityCounter = document.getElementById("player-e-ability-counter");
        this.playerRAbilityCounter = document.getElementById("player-r-ability-counter");

        this.playerQAbilityProgressLayer = document.getElementById("player-q-ability-progress-layer");
        this.playerEAbilityProgressLayer = document.getElementById("player-e-ability-progress-layer");
        this.playerRAbilityProgressLayer = document.getElementById("player-r-ability-progress-layer");

        this.playerRAbilityHotkeyLabel = document.getElementById("player-q-ability-hotkey-label");
        this.playerRAbilityHotkeyLabel = document.getElementById("player-e-ability-hotkey-label");
        this.playerRAbilityHotkeyLabel = document.getElementById("player-r-ability-hotkey-label");
    }

    bindEvents() {
        const events = this.game.events;

        events.addEventListener("levelup", () => {
            this.updateLevel();
        });

        events.addEventListener("xp-gained", () => {
            this.updateXp();
        });

        events.addEventListener("player-died", () => {
            this.update(true);
        });

        events.addEventListener("wave-levelup", e => {
            this.waveLevelCounter.innerText = `WAVE ${e.detail.level}`;
        });


        events.addEventListener("obstacle-destroyed", e => {
            this.obstaclesDestroyedCounter.innerText = Math.round(e.detail.obstaclesDestroyed);
        });

        events.addEventListener("damage-dealt", e => {
            this.damageDealtCounter.innerText = Math.round(e.detail.damageDealt);
        });

        events.addEventListener("damage-received", e => {
            this.damageReceivedCounter.innerText = Math.round(e.detail.damageReceived);
        });
    }

    updateCommonStats(){
        const player = this.player;

        for(const commonStat in HUD.COMMON_STATS){
            const config = HUD.COMMON_STATS[commonStat];
            const value = player.effectiveStats[config.camelCasedName] ?? config.default;
            this.commonStatsLabels[commonStat].innerText = `${format(
                config.percentage ? value*100 : value, 
                config.decimals
            )}${config.percentage ? "%" : ""}`;
        }
    }

    updateHP(){
        const player = this.player;
        this.ressources.hp.progressBar.style.width = `${player.hpPercentage*100}%`;
        this.ressources.hp.label.innerText = `${format(player.hp)} / ${format(player.effectiveStats.maxHp ?? 0)}`;
    }

    updateMana(){
        const player = this.player;
        this.ressources.mana.progressBar.style.width = `${player.manaPercentage*100}%`;
        this.ressources.mana.label.innerText = `${format(player.mana)} / ${format(player.effectiveStats.maxMana ?? 0)}`;
    }

    updateXp() {
        const player = this.player;
        const { progressBar, label } = this.ressources.xp;

        progressBar.style.width = `${player.xpProgress*100}%`;

        label.textContent = player.isMaxLevel
            ? "MAX"
            : `${format(player.xp)} / ${format(player.requiredXP)}`;
    }

    updateLevel(){
        this.levelLabel.innerText = this.player.level;
        this.updateXp();
    }

    updateEffects(){
        const player = this.player;

        // Create missing effect elements.
        for(const [id, effect] of player.effects){
            if(effect.isExpired) continue;

            if(!this.effectsElements.has(id))
                this.createEffectElement(id);
        }

        // Update or remove existing effect elements.
        for(const [id, element] of this.effectsElements){
            const effect = player.effects.get(id);

            if(!effect || effect.isExpired){
                this.removeEffectElement(id);
                continue;
            }

            element.progressBar.style.width = `${effect.progress*100}%`;
        }
    }

    updateDistanceTraveled(){
        this.distanceTraveledCounter.innerText = Math.round(this.player.distanceTraveled);
    }

    updateAbilities(){
        const player = this.game.player;

        // Q Ability
        const remainingCooldownQ = player.remainingCooldownQ;
        const cooldownProgressQ = 1 - player.cooldownProgressQ;

        if(remainingCooldownQ <= 0){
            this.playerQAbilityCounter.style.display = "none";
            this.playerQAbilityProgressLayer.style.display = "none";
        }
        else {
            this.playerQAbilityCounter.style.display = "block";
            this.playerQAbilityProgressLayer.style.display = "block";

            this.playerQAbilityCounter.innerText =
                `${format(remainingCooldownQ/1000, remainingCooldownQ < 5000 ? 1 : 0)}`;

            this.playerQAbilityProgressLayer.style.height =
                `${cooldownProgressQ * 100}%`;
        }

        // E Ability
        const remainingCooldownE = player.remainingCooldownE;
        const cooldownProgressE = 1 - player.cooldownProgressE;

        if(remainingCooldownE <= 0){
            this.playerEAbilityCounter.style.display = "none";
            this.playerEAbilityProgressLayer.style.display = "none";
        }
        else {
            this.playerEAbilityCounter.style.display = "block";
            this.playerEAbilityProgressLayer.style.display = "block";

            this.playerEAbilityCounter.innerText =
                `${format(remainingCooldownE/1000, remainingCooldownE < 5000 ? 1 : 0)}`;

            this.playerEAbilityProgressLayer.style.height =
                `${cooldownProgressE * 100}%`;
        }

        // R Ability
        const remainingCooldownR = player.remainingCooldownR;
        const cooldownProgressR = 1 - player.cooldownProgressR;

        if(remainingCooldownR <= 0){
            this.playerRAbilityCounter.style.display = "none";
            this.playerRAbilityProgressLayer.style.display = "none";
        }
        else {
            this.playerRAbilityCounter.style.display = "block";
            this.playerRAbilityProgressLayer.style.display = "block";

            this.playerRAbilityCounter.innerText =
                `${format(remainingCooldownR/1000, remainingCooldownR < 5000 ? 1 : 0)}`;

            this.playerRAbilityProgressLayer.style.height =
                `${cooldownProgressR * 100}%`;
        }

        if(!this.hotkeysUpdate){
            this.playerRAbilityHotkeyLabel.innerText = keyCodeToChar(player.fireLeftRocketKey);
            this.playerRAbilityHotkeyLabel.innerText = keyCodeToChar(player.fireRightRocketKey);
            this.playerRAbilityHotkeyLabel.innerText = keyCodeToChar(player.ultimateKey);
            this.hotkeysUpdate = true;
        }
    }
    
    update(force = false) {
        const t = performance.now();
        if (!force && t - this.lastUpdateTime < HUD.INTERVAL)
            return;

        this.lastUpdateTime = t;

        this.updateCommonStats();
        this.updateHP();
        this.updateMana();
        this.updateEffects();
        this.updateDistanceTraveled();
        this.updateAbilities();
    }
}