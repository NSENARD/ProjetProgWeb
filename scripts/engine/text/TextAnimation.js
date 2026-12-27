// scripts/engine/text/TextAnimation.js

class TextAnimation {
    // Proposé par ChatGPT
    static appear(elapsed, duration = 200) {
        const p = clamp(0, elapsed/duration, 1)

        // Agrandir rapidement le texte jusqu'à dépasser légèrement sa taille normale.
        if (p < 0.5) {
            const t = p*2
            return 0.55 + 0.8*(1 - (1 - t)**3)
        }

        // Revenir progressivement à la taille normale.
        return 1.35 - 0.35*(p - 0.5)*2
    }

    // Écrit à la main par Baha Zlitni
    static disappear(ttl, duration = 450) {
        return clamp(0, ttl/duration, 1)
    }
}