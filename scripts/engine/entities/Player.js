// scripts/engine/entities/Player.js

// Écrit à la main par Baha Zlitni et Senard Noé, relu par Selim Boudehane
class Player extends ArmedEntity {
    // Écrit à la main par Baha Zlitni, ajusté par Senard Noé
    static STATS = Object.freeze({
        speed: 330,
        size: 1,

        maxHp: 320,
        hpRegen: 2,
        armor: 41,
        magicResist: 26,
        damageReduction: 0,

        maxMana: 250,
        manaRegen: 10,

        damage: 80,
        power: 60,
        attackSpeed: 4,
        criticalChance: 0,
        criticalDamage: 2,
        abilityHaste: 0,

        magicPenetration: 0,
        flatMagicPenetration: 0,
        armorPenetration: 0,
        lethality: 0,

        tenacity: 0,
        slowResistance: 0,

        bulletCount: 1,
        bulletSpeed: 600,
        bulletSize: 1,
        bulletRange: 300,

        luck: Infinity,
    })
    
    // Écrit à la main par Baha Zlitni, ajusté par Senard Noé
    static GROWTH = Object.freeze({
        maxHp: 50,
        armor: 5,
        magicResist: 2,
        maxMana: 30,
        manaRegen: 0.9,
        hpRegen: 0.5,
        damage: 12,
        power: 20,
        attackSpeed: 0.18
    })

    static LEVEL_CAP = 30

    // Écrit à la main par Baha Zlitni
    static TRAILS = {
        interceptor: { engines: [[22, 62], [42, 62]], wing: [6, 53], color: "sky" },
        crescent:    { engines: [[22, 59], [42, 59]], wing: [4, 58], color: "lime" },
        gunship:     { engines: [[18, 61], [46, 61]], wing: [6, 48], color: "fire" },
        phantom:     { engines: [[32, 56]],           wing: [3, 55], color: "plasma" }
    }

    // Formule suggérée par ChatGPT
    static LEVELS_XP_CAP = Array.from(
        { length: this.LEVEL_CAP - 1 },
        (_, n) => 280 + 35*n + 5*n**2
    )

    // Écrit à la main par Baha Zlitni
    static getStatsAtLevel(level){
        level = clamp(1, level, this.LEVEL_CAP)

        const stats = Player.STATS
        const growth = Player.GROWTH
        const result = {}

        for (const [attribute, base] of Object.entries(stats))
            result[attribute] = base + (growth[attribute] ?? 0)*(level - 1)
        
        if(level >= 6){
            result.bulletRange += 100
            result.bulletSpeed += 100
        }

        if(level >= 15){
            result.bulletRange += 100
            result.bulletSpeed += 100
        }

        if(level >= 30){
            result.bulletCount += 2
            result.bulletRange += 100
            result.bulletSpeed += 100
        }

        return result
    }

    // Écrit à la main par Senard Noé et Baha Zlitni
    constructor({ id, x, y, width, height, hotkeys, skin = "interceptor" }){
        super({
            id,
            x,
            y,
            width,
            height,
            vector: [0, 0],
            baseStats: Player.getStatsAtLevel(1),
            hitbox: null,
            shape: "circle",
        })

        this._hotkeys = hotkeys

        this._xp = 0
        this._level = 1

        this._mainBulletSource = new BulletSource({
            id: `${id}-main-bullet-source`,
            parent: this,
            x: 0.5,
            y: 0,
            angle: 0
        })

        this._mainLaserSource = new LaserSource({
            id: `${id}-main-laser-source`,
            parent: this,
            x: 0.5,
            y: 0,
            angle: 0,
            baseStats: { power: 50 }
        })

        this._leftRocketSource = new RocketSource({
            id: `${id}-left-rocket-source`,
            parent: this,
            x: 0.25,
            y: 0.5
        })
        this._rightRocketSource = new RocketSource({
            id: `${id}-right-rocket-source`,
            parent: this,
            x: 0.75,
            y: 0.5
        })

        const laserEvents = this._mainLaserSource.events
        laserEvents.addEventListener("exhausted", () => this.emit("main-laser-exhausted"))

        this.addDamageSource(this._mainBulletSource)
        this.addDamageSource(this._mainLaserSource)
        this.addDamageSource(this._leftRocketSource)
        this.addDamageSource(this._rightRocketSource)

        this._damageDealt = 0
        this._distanceTraveled = 0
        this._obstaclesDestroyed = 0
        this._damageReceived = 0

        this._ultimate = {
            id: "ascension",
            name: "Ascension",
            castWhileControlled: true,
            cleanseOnCast: true,
            remainingCooldown: 0,
            abilityHasteUponUsage: 0,
        }

        this._skin = Object.hasOwn(Player.TRAILS, skin) ? skin : "interceptor"
        const { engines, wing: [wingX, wingY] } = Player.TRAILS[this.skin]
        for(const [x, y] of engines){
            this._emitters.push(new TrailEmitter({
                source: this, x: x/64, y: y/64,
                propsGetter: () => this.mainTrailProps()
            }))
        }
        for(const side of [-1, 1]){
            this._emitters.push(new TrailEmitter({
                source: this, x: side === -1 ? wingX/64 : 1 - wingX/64, y: wingY/64,
                propsGetter: () => this.wingTrailProps(side)
            }))
        }
    }

    get ultimateTier(){ return Effect.tier(Math.ceil(this.level/5)) }

    // Ascension gagne un palier tous les cinq niveaux.
    get ultimate(){
        const tier = this.ultimateTier
        const bonus = tier - 1
        return {
            ...this._ultimate,
            tier,
            cooldown: 60000 - bonus*2500,
            manaConsumption: 100 + bonus*10,
            effect: {
                id: this._ultimate.id,
                tier,
                category: Effect.CATEGORIES.BUFF,
                family: Effect.FAMILIES.IMMUNITY,
                tags: [Effect.TAGS.IMMUNE_TO_CROWD_CONTROL],
                duration: 10000 + bonus*1250,
                modifiers: {
                    power:                { percent: 0.10 + 0.05*bonus },
                    damage:               { percent: 0.10 + 0.05*bonus },
                    speed:                { percent: 0.10 + 0.02*bonus },
                    abilityHaste:         { add: 5*tier },
                    criticalChance:       { add: 0.15 + 0.025*bonus },
                    criticalDamage:       { add: 0.15 + 0.05*bonus },
                    bulletCount:          { add: 1 },
                    bulletRange:          { add: 100 + 25*bonus },
                    bulletSpeed:          { add: 100 + 25*bonus },
                    magicPenetration:     { add: 0.10 },
                    flatMagicPenetration: { add: 20 },
                    armorPenetration:     { add: 0.10 },
                    lethality:            { add: 15 },
                    slowResistance:       { add: 15 },
                    size:                 { multiply: 0.75 },
                    attackSpeed:          { percent: 0.20 + 0.05*bonus }
                }
            }
        }
    }

    // Écrit à la main par Senard Noé
    get levelOneStats(){ return Player.STATS }
    get growthStats(){ return Player.GROWTH }
    get mechanics(){ return Player.MECHANICS }

    get distanceTraveled(){ return this._distanceTraveled }
    get damageDealt(){ return this._damageDealt }
    get obstaclesDestroyed(){ return this._obstaclesDestroyed }
    get damageReceived(){ return this._damageReceived }

    // Écrit à la main par Senard Noé
    addDamageDealt(damage){ 
        if(!this.isActive) return
        this._damageDealt += Math.max(0, damage)
    }
    // Écrit à la main par Senard Noé
    addDistanceTraveled(distance){ 
        if(!this.isActive) return
        this._distanceTraveled += Math.max(0, distance)
    }
    // Écrit à la main par Senard Noé
    addObstaclesDestroyed(n){ 
        if(!this.isActive) return
        this._obstaclesDestroyed += Math.max(0, n)
    }
    // Écrit à la main par Senard Noé
    receiveDamage(amount){ 
        const actualDamageDealt = super.receiveDamage(amount)
        this._damageReceived += actualDamageDealt
        return actualDamageDealt
    }


    // Écrit à la main par Baha Zlitni
    set level(level){
        const oldMaxHp = this.effectiveStats.maxHp ?? 0
        const oldMaxMana = this.effectiveStats.maxMana ?? 0

        this._level = clamp(1, level, Player.LEVEL_CAP)
        this.baseStats = Player.getStatsAtLevel(this.level)

        if (this.isActive){
            const newMaxHp = this.effectiveStats.maxHp ?? 0
            const newMaxMana = this.effectiveStats.maxMana ?? 0
            this._hp.amount += newMaxHp - oldMaxHp
            this._mana.amount += newMaxMana - oldMaxMana
        }
    }

    // Écrit à la main par Baha Zlitni
    levelUp(){
        if(!this.isActive || this.isMaxLevel) return false
        this.level += 1
        return true
    }

    // Écrit à la main par Baha Zlitni
    gainXP(xp){
        if (!this.isActive || xp <= 0 || this.isMaxLevel) return 0

        const previousLevel = this.level

        this._xp += xp

        while(!this.isMaxLevel){
            const requiredXP = this.requiredXP

            if (this.xp < requiredXP) break

            this._xp -= requiredXP
            this.levelUp()
        }

        if (this.isMaxLevel) this._xp = Infinity
        return this.level - previousLevel
    }

    // Écrit à la main par Senard Noé
    get skin(){ return this._skin }
    get level(){ return this._level }
    get xp(){ return this._xp }
    get isMaxLevel(){ return this.level >= Player.LEVEL_CAP }
    get requiredXP(){
        if (this.isMaxLevel) return 0
        return Player.LEVELS_XP_CAP[this.level - 1]
    }
    get xpProgress(){
        if (this.isMaxLevel) return 1
        return this.xp/this.requiredXP
    }

    // Écrit à la main par Senard Noé
    get moveUpKey(){ return this._hotkeys.moveUp }
    get moveDownKey(){ return this._hotkeys.moveDown }
    get moveLeftKey(){ return this._hotkeys.moveLeft }
    get moveRightKey(){ return this._hotkeys.moveRight }
    get fireLaserKey(){ return this._hotkeys.fireLaser }
    get fireLeftRocketKey(){ return this._hotkeys.fireLeftRocket }
    get fireRightRocketKey(){ return this._hotkeys.fireRightRocket }
    get ultimateKey(){ return this._hotkeys.ultimateKey }
    get mainBulletSource(){ return this._mainBulletSource }
    get mainLaserSource(){ return this._mainLaserSource }
    get leftRocketSource(){ return this._leftRocketSource }
    get rightRocketSource(){ return this._rightRocketSource }
    get remainingCooldownQ(){ return this._leftRocketSource.cooldownRemaining }
    get remainingCooldownE(){ return this._rightRocketSource.cooldownRemaining }
    get remainingCooldownR(){ return this._ultimate.remainingCooldown }

    // Écrit à la main par Baha Zlitni
    get ultimateCooldown(){
        const multiplier = Game.abilityHasteMultiplier(this._ultimate.abilityHasteUponUsage)
        return multiplier*this.ultimate.cooldown
    }

    static cooldownProgress(total, remaining){
        if(total === 0) return 1
        return clamp(0, (total - remaining)/total, 1)
    }

    get cooldownProgressQ(){
        return Player.cooldownProgress(this.leftRocketSource.cooldown, this.remainingCooldownQ)
    }
    get cooldownProgressE(){
        return Player.cooldownProgress(this.rightRocketSource.cooldown, this.remainingCooldownE)
    }
    get cooldownProgressR(){
        return Player.cooldownProgress(this.ultimateCooldown, this.remainingCooldownR)
    }

    // Écrit à la main par Baha Zlitni
    useUltimate(){
        const ultimate = this.ultimate
        if(
            !this.canCastAbility(ultimate)
            || this.remainingCooldownR > 0
            || this.mana < ultimate.manaConsumption
        ) return { used: false, cleansed: false }

        const cleansed = ultimate.cleanseOnCast ? this.cleanse() : false

        const { effect, manaConsumption } = ultimate
        const { tier, duration } = effect
        const weaponBuff = { tier, duration, category: Effect.CATEGORIES.BUFF, family: Effect.FAMILIES.MODIFIER }

        // Figer le délai avant d'appliquer le bonus de hâte d'Ascension.
        this._ultimate.abilityHasteUponUsage = this.effectiveStats.abilityHaste
        this._ultimate.remainingCooldown = this.ultimateCooldown

        // Joueur
        this.addEffect(new Effect(effect))

        // Balle
        this._mainBulletSource.addEffect(new Effect({
            ...weaponBuff,
            id: "ascension-bullet",
            modifiers: {
                damageMultiplier: { percent: 0.025*(tier - 1) }
            },
        }))

        this._mainBulletSource.addOnHitEffect(OnHitEffect.burn({
            tier, duration,
            dps: this.effectiveStats.damage*0.05,
            damageType: "physical",
            burnDuration: 750,
            interval: 250
        }))

        // Laser
        this._mainLaserSource.addEffect(new Effect({
            ...weaponBuff,
            id: "ascension-laser",
            modifiers: {
                power: effect.modifiers.power,
                lambda: { add: -200 - 10*(tier - 1) }
            }
        }))

        // Roquettes
        for(const rocketSource of [this._leftRocketSource, this._rightRocketSource]){
            rocketSource.addEffect(new Effect({
                ...weaponBuff,
                id: "ascension-rocket",
                modifiers: { power: effect.modifiers.power }
            }))
            rocketSource.addOnHitEffect(OnHitEffect.burn({
                tier, duration,
                dps: this.effectiveStats.power*0.1,
                damageType: "magic",
                burnDuration: 2000,
                interval: 500
            }))
        }

        this.spendMana(manaConsumption)
        this.emit("ultimate-used")

        return { used: true, cleansed }
    }

    // Écrit à la main par Senard Noé
    updateSprite(){
        this.spriteSrc = `player/${this._skin}/${this.hpState}`
    }

    // Écrit à la main par Senard Noé et Baha Zlitni
    updateActive(dt){
        super.updateActive(dt)
        this._ultimate.remainingCooldown -= Math.min(this._ultimate.remainingCooldown, dt)
        this.updateSprite()
    }

    // Écrit à la main par Baha Zlitni
    get isAscended(){ return this.hasEffect("ascension") }
    get engineDisabled(){ return !this.canMove }

    // Écrit à la main par Baha Zlitni (valeurs ajustées par ChatGPT)
    wingTrailProps(side){
        if(!this.isAscended || this.engineDisabled) return null
        return {
            frequency: 42,
            angleOffset: side*0.16*Math.sin(this.age*0.018),
            spread: Math.PI/60,
            exhaustSpeed: [410, 455],
            lifetime: [230, 340],
            size: TrailEmitter.size(1, 3, this.size),
            color: "gold"
        }
    }

    // Écrit à la main par Baha Zlitni (valeurs ajustées par ChatGPT)
    mainTrailProps(){
        const trail = Player.TRAILS[this.skin]
        const disabled = this.engineDisabled
        const t = this.age/1000
        const speed = clamp(0, this.speed/Player.STATS.speed, 1.75)

        if(this.isAscended){
            return {
                frequency: disabled ? 0 : (145 + 18*speed + 10*Math.sin(14*t))/trail.engines.length,
                spread: (10 - 2*speed)*Math.PI/180,
                exhaustSpeed: [290 + 35*speed, 430 + 50*speed],
                lifetime: [205 + 15*speed, 315 + 30*speed],
                size: TrailEmitter.size(2, 5, this.size),
                color: "ascension"
            }
        }

        // Les statistiques de base tiennent déjà compte du niveau du joueur.
        const damage = clamp(0, this.effectiveStats.damage/Math.max(1, this.baseStats.damage) - 1, 1)
        const power = this.isSilenced ? 0 :
            clamp(0, this.effectiveStats.power/Math.max(1, this.baseStats.power) - 1, 1)
        const damageStress = clamp(0, (0.35 - this.hpPercentage)/0.35, 1)
        const critical = this.hpPercentage < 0.15
        const rooted = this.isRooted
        const instability = damageStress + (critical ? 0.4 : 0) + (rooted ? 0.5 : 0)
        const pulse = 0.6*Math.sin(23*t) + 0.4*Math.sin(37*t)
        const thrust = speed === 0 ? 0.4 : speed
        let frequency = (42 + 116*thrust)*(1 + 0.32*damage)
        frequency *= 1 + instability*(0.32*pulse - 0.1)
        if(rooted) frequency *= 0.48

        let color = trail.color
        if(critical) color = "fire"
        else if(power > 0.05) color = "cosmic"
        else if(damage > 0.1) color = "amber"

        return {
            frequency: disabled ? 0 : clamp(0, frequency, 280)/trail.engines.length,
            spread: (20 - 6*speed + 22*instability + (this.isDisarmed ? 4 : 0))*Math.PI/180,
            exhaustSpeed: [40 + 70*thrust, 100 + 150*thrust + 35*damage],
            lifetime: [105 + 45*thrust + 40*power, 205 + 130*thrust + 85*power],
            size: TrailEmitter.size(1, 4, this.size*(1 + 0.4*damage)),
            color
        }
    }

    get isCollector(){ return true }
}
