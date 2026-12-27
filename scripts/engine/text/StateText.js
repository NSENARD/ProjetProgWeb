// scripts/engine/text/StateText.js

// Fourni par ChatGPT
class StateText {
    static FONT_SIZE = 12
    static BAR_HEIGHT = 3
    static BAR_GAP = 4
    static HP_BAR_GAP = 6
    static HP_BAR_SPACE = 18

    static STATES = [
        {
            tag: Effect.TAGS.SUPPRESSED,
            text: "SUPPRESSED!",
            color: "#D084FF"
        },
        {
            tag: Effect.TAGS.STUNNED,
            text: "STUNNED!",
            color: "#FFD84A"
        },
        {
            tag: Effect.TAGS.ROOTED,
            text: "ROOTED!",
            color: "#65DC91"
        },
        {
            tag: Effect.TAGS.DISARMED,
            text: "DISARMED!",
            color: "#FFA45B"
        },
        {
            tag: Effect.TAGS.SILENCED,
            text: "SILENCED!",
            color: "#e0f3ff"
        },
        {
            tag: Effect.TAGS.SLOWED,
            text: "SLOWED!",
            color: "#7CCEFF"
        }
    ]

    // ---------------------------------------------------------------------
    // Sélection de l'état
    // ---------------------------------------------------------------------

    static getActiveState(entity) {
        const effects = entity.effects

        for (const state of StateText.STATES) {
            let selected = null

            for (const effect of effects.values()) {
                if (effect.isExpired) continue
                if (!effect.hasTag(state.tag)) continue

                // Si plusieurs effets appliquent le même état,
                // afficher celui qui expire en dernier.
                if (!selected || effect.ttl > selected.ttl)
                    selected = effect
            }

            if (selected) return { ...state, effect: selected }
        }

        return null
    }

    // ---------------------------------------------------------------------
    // Rendu
    // ---------------------------------------------------------------------

    // Fourni par ChatGPT
    static render(ctx, entity) {
        const state = StateText.getActiveState(entity)

        if (!state) return

        const x = Math.round(entity.x)

        const top = entity.y - entity.height/2

        const hpBarTop = top - StateText.HP_BAR_SPACE

        const barY = Math.round(
            hpBarTop
            - StateText.HP_BAR_GAP
            - StateText.BAR_HEIGHT
        )

        const textY = Math.round(
            barY
            - StateText.BAR_GAP
            - StateText.FONT_SIZE/2
        )

        const progress = state.effect.progress

        ctx.save()

        // Libellé de l'état.
        ctx.font = `bold ${StateText.FONT_SIZE}px monospace`
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"

        ctx.fillStyle = state.color
        ctx.strokeStyle = "#080A10"
        ctx.lineWidth = 3
        ctx.lineJoin = "round"

        ctx.strokeText(state.text, x, textY)
        ctx.fillText(state.text, x, textY)

        // Barre de progression indiquant le temps restant avant expiration.
        const barWidth = Math.ceil(
            ctx.measureText(state.text).width
        )

        const barX = Math.round(x - barWidth/2)
        const barHeight = StateText.BAR_HEIGHT

        // Bordure.
        ctx.fillStyle = "#080A10"
        ctx.fillRect(
            barX - 1,
            barY - 1,
            barWidth + 2,
            barHeight + 2
        )

        // Arrière-plan.
        ctx.fillStyle = "#303440"
        ctx.fillRect(barX, barY, barWidth, barHeight)

        // Durée restante.
        ctx.fillStyle = state.color
        ctx.fillRect(
            barX,
            barY,
            Math.round(barWidth*progress),
            barHeight
        )

        ctx.restore()
    }
}