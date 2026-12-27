// scripts/engine/text/WaveAnnouncement.js

// Fourni par ChatGPT
class WaveAnnouncement {
    static render(ctx, waves) {
        const progress = waves.intermissionProgress
        if (progress >= 1) return

        const { level, rating } = waves.lastResult
        const split = 0.55
        const showingRating = progress < split
        const phase = showingRating ? progress / split : (progress - split) / (1 - split)
        const title = showingRating ? rating : `WAVE ${level}!`
        const accent = showingRating ? "#FFB52E" : "#2AD5FF"
        const scale = 0.6 + 0.4 * TextAnimation.appear(phase, 0.18)

        ctx.save()
        ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2)
        ctx.globalAlpha = Math.min(1, phase / 0.08, (1 - phase) / 0.24)
        ctx.scale(scale, scale)
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.lineJoin = "round"
        ctx.strokeStyle = "#080A22"

        // Décaler la couche colorée de quelques pixels pour créer une ombre de style arcade.
        ctx.font = '42px "Arcade Normal", monospace'
        ctx.lineWidth = 8
        ctx.strokeText(title, 0, 5)
        ctx.strokeText(title, 0, 0)
        ctx.fillStyle = accent
        ctx.fillText(title, 0, 5)
        ctx.fillStyle = "#FFFFFF"
        ctx.fillText(title, 0, 0)

        // Des étincelles pixelisées jaillissent des deux extrémités du titre.
        const offset = Math.round(ctx.measureText(title).width / 2 + 20 + phase * 16)
        ctx.fillStyle = accent
        for (const side of [-1, 1]) {
            const x = side * offset
            ctx.fillRect(x - 2, -10, 4, 20)
            ctx.fillRect(x - 10, -2, 20, 4)
            ctx.fillRect(x + side * 12 - 2, -15, 4, 4)
        }

        ctx.restore()
    }
}
