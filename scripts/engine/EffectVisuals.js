// Given by ChatGPT
class EffectVisuals {
    static visuals = new Map([
        [
            Effect.TAGS.GHOSTED,
            {
                getOpacity(effect) {
                    const interval = 100
                    const elapsed = effect.duration - effect.ttl

                    return Math.floor(elapsed / interval) % 2 === 0
                        ? 1
                        : 0.25
                }
            }
        ]
    ])

    static getSpriteOpacity(entity) {
        let opacity = 1

        for (const [id, effect] of entity.effects) {
            if (effect.ttl <= 0) continue

            const visual = this.visuals.get(id)

            if (visual?.getOpacity)
                opacity *= visual.getOpacity(effect)
        }

        return opacity
    }
}