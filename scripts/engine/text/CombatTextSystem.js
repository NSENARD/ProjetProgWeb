// scripts/engine/text/CombatTextSystem.js

class CombatTextSystem {
    constructor() {
        this._texts = new Map();
    }

    show(text) {
        this._texts.set(text.target, text);
        return text;
    }

    recordDamage(target, amount, type, critical = false) {
        return this.show(new DamageText({ target, amount, type, critical }));
    }

    recordXP(target, amount) {
        return this.show(new XPText({ target, amount }));
    }

    recordLevelUp(target, level) {
        return this.show(new LevelUpText({ target, level }));
    }

    update(dt) {
        if (dt <= 0) return;

        for (const [target, text] of this._texts) {
            text.update(dt);
            if (text.isExpired) this._texts.delete(target);
        }
    }

    render(ctx) {
        for (const text of this._texts.values()) text.render(ctx);
    }

    renderStates(ctx, entities) {
        for (const entity of entities) {
            if (entity instanceof DamageableEntity && entity.isAlive)
                StateText.render(ctx, entity);
        }
    }

    clear() {
        this._texts.clear();
    }
}
