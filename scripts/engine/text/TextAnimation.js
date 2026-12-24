// scripts/engine/text/TextAnimation.js

// Given by ChatGPT
class TextAnimation {
    static appear(elapsed, duration = 200) {
        const p = clamp(0, elapsed/duration, 1);

        // Scale up rapidly with an overshoot.
        if (p < 0.5) {
            const t = p*2;

            return 0.55 + 0.8*(1 - (1 - t)**3);
        }

        // Settle back to normal size.
        return 1.35 - 0.35*(p - 0.5)*2;
    }

    static disappear(ttl, duration = 450) {
        return clamp(0, ttl/duration, 1);
    }
}