// scripts/engine/entities/Player.js

class Player extends ArmedEntity {
    static STATS = Object.freeze({
        velocity: 330,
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
    });
    
    static MECHANICS = Object.freeze({
        rocketExplosion: {
            shockwaves: [
                {
                    delay: 0,
                    damageRatio: 1
                }
            ]
        }
    });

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
    });

    static LEVEL_CAP = 30;

    static LEVELS_XP_CAP = Array.from(
        { length: this.LEVEL_CAP - 1 },
        (_, n) => 280 + 35*n + 5*n**2
    );

    static getStatsAtLevel(level) {
        level = clamp(1, level, this.LEVEL_CAP);

        const stats = Player.STATS;
        const growth = Player.GROWTH;
        const result = {};

        for (const [attribute, base] of Object.entries(stats))
            result[attribute] = base + (growth[attribute] ?? 0)*(level - 1);
        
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

        return result;
    }

    constructor({ id, x, y, width, height, hotkeys }) {
        super({
            id,
            x,
            y,
            width,
            height,
            vector: [0, 0],
            baseStats: Player.getStatsAtLevel(1),
            hitbox: null,
            shape: "circle"
        });

        this._hotkeys = hotkeys;

        this._xp = 0;
        this._level = 1;

        this._mainBulletSource = new BulletSource({
            id: `${id}-main-bullet-source`,
            parent: this,
            x: 0.5,
            y: 0,
            angle: 0
        });

        this._mainLaserSource = new LaserSource({
            id: `${id}-main-laser-source`,
            parent: this,
            x: 0.5,
            y: 0,
            angle: 0,
            baseStats: { power: 50 }
        });

        this._leftRocketSource = new RocketSource({
            id: `${id}-left-rocket-source`,
            parent: this,
            x: 0.25,
            y: 0.5
        });
        this._rightRocketSource = new RocketSource({
            id: `${id}-right-rocket-source`,
            parent: this,
            x: 0.75,
            y: 0.5
        });

        this.addDamageSource(this._mainBulletSource);
        this.addDamageSource(this._mainLaserSource);
        this.addDamageSource(this._leftRocketSource);
        this.addDamageSource(this._rightRocketSource);

        this._damageDealt = 0;
        this._distanceTraveled = 0;
        this._obstaclesDestroyed = 0;
        this._damageReceived = 0;

        this._ultimate = {
            id: "ascension",
            name: "Ascension",

            cooldown: 60000,
            remainingCooldown: 0,
            abilityHasteUponUsage: 0,
            manaConsumption: 100,

            effect: {
                id: "ascension",
                tags: [Effect.TAGS.IMMUNE_TO_CROWD_CONTROL],
                duration: 15000,

                modifiers: {
                    power:                { percent: 0.10 },
                    damage:               { percent: 0.10 },
                    velocity:             { percent: 0.10 },
                    abilityHaste:         { percent: 0.10 },
                    criticalChance:       { add: 0.15 },
                    criticalDamage:       { add: 0.15 },
                    lambda:               { add: -200 },
                    bulletCount:          { add: 2 },
                    bulletRange:          { add: 100 },
                    bulletSpeed:          { add: 100 },
                    magicPenetration:     { add: 0.10 },
                    flatMagicPenetration: { add: 20 },
                    armorPenetration:     { add: 0.10 },
                    lethality:            { add: 15 },
                    slowResistance:       { add: 15 },
                    size:                 { multiply: 0.85 },
                    attackSpeed:          { percent: 0.20 }
                }
            }
        };
    }

    // Stats.
    get levelOneStats() { return Player.STATS; }
    get growthStats(){ return Player.GROWTH; }
    get mechanics(){ return Player.MECHANICS; }

    get distanceTraveled(){ return this._distanceTraveled; }
    get damageDealt(){ return this._damageDealt; }
    get obstaclesDestroyed(){ return this._obstaclesDestroyed; }
    get damageReceived(){ return this._damageReceived }

    addDamageDealt(damage){ 
        if(!this.isAlive) return;
        this._damageDealt += Math.max(0, damage);
    }
    addDistanceTraveled(distance){ 
        if(!this.isAlive) return;
        this._distanceTraveled += Math.max(0, distance);
    }
    addObstaclesDestroyed(n){ 
        if(!this.isAlive) return;
        this._obstaclesDestroyed += Math.max(0, n);
    }

    receiveDamage(amount){ 
        const actualDamageDealt = super.receiveDamage(amount);
        this._damageReceived += actualDamageDealt;
        return actualDamageDealt;
    }


    // Level progression
    set level(level){
        const oldMaxHp = this.effectiveStats.maxHp ?? 0;
        const oldMaxMana = this.effectiveStats.maxMana ?? 0;

        this._level = clamp(1, level, Player.LEVEL_CAP);
        this.baseStats = Player.getStatsAtLevel(this.level);

        if (this.isAlive){
            const newMaxHp = this.effectiveStats.maxHp ?? 0;
            const newMaxMana = this.effectiveStats.maxMana ?? 0;
            this._hp.amount += newMaxHp - oldMaxHp;
            this._mana.amount += newMaxMana - oldMaxMana;
        }
    }

    levelUp(){
        if(this.isMaxLevel) return false;
        this.level += 1;
        return true;
    }

    gainXP(xp){
        if (xp <= 0 || this.isMaxLevel) return 0;

        const previousLevel = this.level;

        this._xp += xp;

        while(!this.isMaxLevel){
            const requiredXP = this.requiredXP;

            if (this.xp < requiredXP) break;

            this._xp -= requiredXP;
            this.levelUp();
        }

        if (this.isMaxLevel) this._xp = Infinity;
        return this.level - previousLevel;
    }

    get level(){ return this._level; }
    get xp(){ return this._xp; }
    
    get isMaxLevel(){ return this.level >= Player.LEVEL_CAP; }

    get requiredXP(){
        if (this.isMaxLevel) return 0;
        return Player.LEVELS_XP_CAP[this.level - 1];
    }

    get xpProgress(){
        if (this.isMaxLevel) return 1;
        return this.xp/this.requiredXP;
    }

    // Hotkeys.
    get moveUpKey(){ return this._hotkeys.moveUp; }
    get moveDownKey(){ return this._hotkeys.moveDown; }
    get moveLeftKey(){ return this._hotkeys.moveLeft; }
    get moveRightKey(){ return this._hotkeys.moveRight; }
    get fireLaserKey(){ return this._hotkeys.fireLaser }
    get fireLeftRocketKey(){ return this._hotkeys.fireLeftRocket; }
    get fireRightRocketKey(){ return this._hotkeys.fireRightRocket; }
    get ultimateKey(){ return this._hotkeys.ultimateKey; }

    // Damage sources.
    get mainBulletSource(){ return this._mainBulletSource; }
    get mainLaserSource(){ return this._mainLaserSource; }
    get leftRocketSource(){ return this._leftRocketSource; }
    get rightRocketSource(){ return this._rightRocketSource; }


    // Cooldowns.
    get remainingCooldownQ(){ return this._leftRocketSource.cooldownRemaining; }
    get remainingCooldownE(){ return this._rightRocketSource.cooldownRemaining; }
    get remainingCooldownR(){ return this._ultimate.remainingCooldown; }

    get ultimateCooldown(){
        const multiplier = Game.abilityHasteMultiplier(this._ultimate.abilityHasteUponUsage);
        return multiplier*this._ultimate.cooldown;
    }

    static cooldownProgress(total, remaining){
        if(total === 0) return 1;
        return clamp(0, (total - remaining)/total, 1);
    }

    get cooldownProgressQ(){
        return Player.cooldownProgress(this.leftRocketSource.cooldown, this.remainingCooldownQ);
    }
    get cooldownProgressE(){
        return Player.cooldownProgress(this.rightRocketSource.cooldown, this.remainingCooldownE);
    }
    get cooldownProgressR(){
        return Player.cooldownProgress(this.ultimateCooldown, this.remainingCooldownR);
    }

    // Ultimate.
    useUltimate(){
        if(this.remainingCooldownR > 0 || this.mana < this._ultimate.manaConsumption) return;

        this.cleanse();
        const effect = this._ultimate.effect;

        // Player
        this.addEffect(new Effect({
            id: effect.id,
            category: Effect.CATEGORIES.BUFF,
            family: Effect.FAMILIES.IMMUNITY,
            duration: effect.duration,
            tags: effect.tags,
            modifiers: effect.modifiers
        }));

        // Bullet
        this._mainBulletSource.addEffect(new Effect({
            id: "ascension-bullet",
            category: Effect.CATEGORIES.BUFF,
            duration: effect.duration,
            tags: [],
            modifiers: {
                damage: { percent: 0.10 }
            }
        }));

        // Laser
        this._mainLaserSource.addEffect(new Effect({
            id: "ascension-laser",
            category: Effect.CATEGORIES.BUFF,
            duration: effect.duration,
            tags: [],
            modifiers: {
                power: { percent: 0.10 },
                lambda: { add: -200 }
            }
        }));

        // Rockets
        for(const rocketSource of [this._leftRocketSource, this._rightRocketSource]){
            rocketSource.addEffect(new Effect({
                id: "ascension-rocket",
                category: Effect.CATEGORIES.BUFF,
                duration: effect.duration,
                tags: [],
                modifiers: {
                    power: { percent: 0.10 },
                    abilityHaste: { percent: 0.10 }
                }
            }));
        }

        this._ultimate.abilityHasteUponUsage = this.effectiveStats.abilityHaste ?? 0;
        this._ultimate.remainingCooldown = this.ultimateCooldown;

        this.cleanse();
        this.spendMana(this._ultimate.manaConsumption);
    }

    update(dt){
        super.update(dt);
        this._ultimate.remainingCooldown -= Math.min(this._ultimate.remainingCooldown, dt);
    }
}
