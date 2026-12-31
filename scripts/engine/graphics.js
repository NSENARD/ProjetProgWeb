// scripts/engine/graphics.js

// Nous avons du mal à écrire des fonctions de dessin en pixel art.
// Comme nous manquions d'expérience dans ce domaine, nous avons confié toute la partie graphique à ChatGPT.

const slowEffectCanvas = document.createElement("canvas")
const slowEffectCtx = slowEffectCanvas.getContext("2d")

// Suggéré par Senard Noé avec l'aide de l'IA
const SNOW_PALETTE = [
    null,
    "#55BCEB",
    "#A5E3FF",
    "#F0FCFF"
]

// Suggéré par Senard Noé avec l'aide de l'IA
const SNOWFLAKE_FRAMES = [
    [
        "..1..",
        "1.2.1",
        ".232.",
        "1.2.1",
        "..1.."
    ],
    [
        "1...1",
        ".121.",
        "..3..",
        ".121.",
        "1...1"
    ],
    [
        "..2..",
        ".121.",
        "22322",
        ".121.",
        "..2.."
    ]
]

// Suggéré par Senard Noé avec l'aide de l'IA
const FIRE_PALETTE = [
    null,
    "#B52A15",
    "#FF651C",
    "#FFD36A"
]

// Suggéré par Senard Noé avec l'aide de l'IA
const FIRE_FRAMES = [
    [
        "...1...",
        "...1...",
        "..12...",
        "..122..",
        ".12321.",
        ".12321.",
        "1233321",
        "1233321",
        ".12221."
    ],
    [
        "..1....",
        "..11...",
        "..21...",
        "..2211.",
        ".12321.",
        ".12321.",
        "1233321",
        "1233321",
        ".12221."
    ],
    [
        "....1..",
        "...11..",
        "...21..",
        ".1.221.",
        ".12221.",
        "123321.",
        "1233321",
        "1233321",
        ".12221."
    ]
]

// Fourni par ChatGPT. Préparer les images une seule fois pour garder les pixels nets en rotation.
const PROJECTILE_FIRE_FRAMES = [
    [
        "...1221...",
        "..233332..",
        ".123..321.",
        ".23....32.",
        "123....21.",
        "13......2.",
        "12......21",
        ".2.......1",
        ".21.......",
        "..1.....2.",
        "..........",
        ".2........",
        ".........."
    ],
    [
        "...1221...",
        "..233332..",
        ".123..321.",
        ".23....32.",
        ".12....321",
        ".2......31",
        "12......21",
        "1.......2.",
        ".......12.",
        ".2......21",
        ".........1",
        "..........",
        "........2."
    ],
    [
        "...1221...",
        "..233332..",
        ".123..321.",
        ".23....32.",
        ".32....21.",
        ".2......21",
        "12......12",
        "2........2",
        "1........1",
        "..........",
        "..2.....1.",
        "..........",
        "1........."
    ]
].map(pattern => {
    const canvas = document.createElement("canvas")
    canvas.width = pattern[0].length
    canvas.height = pattern.length
    const ctx = canvas.getContext("2d")
    for(let y = 0; y < canvas.height; y++){
        for(let x = 0; x < canvas.width; x++){
            const color = FIRE_PALETTE[pattern[y][x]]
            if(!color) continue
            ctx.fillStyle = color
            ctx.fillRect(x, y, 1, 1)
        }
    }
    return canvas
})

// Suggéré par Senard Noé avec l'aide de l'IA
const STUN_PALETTE = [
    null,
    "#D99B26",
    "#FFD84A",
    "#FFF4BC"
]

// Suggéré par Senard Noé avec l'aide de l'IA
const STUN_STAR = [
    "..1..",
    "..2..",
    "12321",
    "..2..",
    "..1.."
]

// Écrit à la main par Baha Zlitni
function lum(RGB, L){
    const max = Math.max(...RGB)
    if(max === 0) return [0, 0, 0]
    const a = 255*L/max
    return [RGB[0]*a, RGB[1]*a, RGB[2]*a]
}

// Écrit à la main par Baha Zlitni avec l'aide de ChatGPT
function drawRotatedImage(ctx, image, x, y, width, height, angle){
    const w = Math.round(width)
    const h = Math.round(height)
    const left = Math.round(x + (width - w)/2)
    const top = Math.round(y + (height - h)/2)

    ctx.save()
    ctx.translate(left + w/2, top + h/2)
    ctx.rotate(angle)
    ctx.drawImage(image, -w/2, -h/2, w, h)
    ctx.restore()
}

// Écrit à la main par Baha Zlitni avec l'aide de ChatGPT
function drawPixelCircle(ctx, x, y, radius, thickness = radius){
    // Remplir des segments horizontaux sur une grille de deux pixels. Une faible épaisseur laisse le centre vide.
    const outer = Math.round(radius/2)
    const inner = Math.max(0, outer - Math.ceil(thickness/2))
    for(let row = -outer; row < outer; row++){
        const dy = row + 0.5
        const edge = 2*Math.round(Math.sqrt(outer**2 - dy**2))
        const gap = Math.abs(dy) < inner ? 2*Math.round(Math.sqrt(inner**2 - dy**2)) : 0
        if(gap === 0){
            ctx.fillRect(x - edge, y + 2*row, 2*edge, 2)
        } else {
            ctx.fillRect(x - edge, y + 2*row, edge - gap, 2)
            ctx.fillRect(x + gap, y + 2*row, edge - gap, 2)
        }
    }
}

// Écrit à la main par Baha Zlitni
function drawHPBar(ctx, entity){
    if (!(entity instanceof DamageableEntity)) return
    if (!entity.isActive) return

    const ratio = entity.hpPercentage

    // Nous avons choisi de masquer la barre de vie lorsque l'entité a tous ses points de vie.
    if (ratio >= 1) return

    const width = Math.max(1, Math.round(entity.width))
    const height = 6
    const border = 2
    const offset = 8

    const x = Math.round(entity.x - width/2)
    const y = Math.round(entity.y - entity.height/2 - offset - height)

    const fillWidth = Math.max(1, Math.floor(width*ratio))

    ctx.save()

    // Contour
    ctx.fillStyle = "#000000"
    ctx.fillRect(x - border, y - border, width + 2*border, height + 2*border)

    // Barre de vie vide
    ctx.fillStyle = "#481b24"
    ctx.fillRect(x, y, width, height)

    // Points de vie restants
    ctx.fillStyle = "#e63434"
    ctx.fillRect(x, y, fillWidth, height)

    ctx.restore()
}

// Écrit à la main par Baha Zlitni avec l'aide de l'IA pour le halo lumineux
function drawPixelBullet(ctx, bullet){
    const { x, y, width, height, vector, isCritical } = bullet

    const outline = isCritical ? "#B45309" : "#164E83"
    const body = isCritical ? "#FBBF24" : "#38BDF8"
    const core = isCritical ? "#FFF1A8" : "#E0FAFF"

    // Nous avons décidé d'ajouter un halo lumineux aux coups critiques.
    drawBulletGlow(ctx, bullet, Math.round(x), Math.round(y))

    ctx.save()
    ctx.translate(Math.round(x), Math.round(y))
    ctx.rotate(Math.atan2(vector[1], vector[0]) + Math.PI / 2)

    const w = width
    const h = height

    // Contour
    ctx.fillStyle = outline
    ctx.fillRect(-w/2, -h/3, w, 5*h/6)

    // Corps
    ctx.fillStyle = body
    ctx.fillRect(-w/3, -h/2, 2*w/3, h)

    // Coeur
    ctx.fillStyle = core
    ctx.fillRect(-w/6, -h/3, w/3, 2*h/3)

    ctx.restore()
}

// Fourni par ChatGPT
function drawBulletGlow(ctx, bullet, x, y){
    if (!bullet.isCritical) return

    const { width, height } = bullet

    ctx.save()

    ctx.translate(x, y)
    ctx.rotate(bullet.angle)

    ctx.globalCompositeOperation = "lighter"

    ctx.shadowColor = "#FFAA00"
    ctx.shadowBlur = 12 * bullet.size

    ctx.fillStyle = "#FFAA00"
    ctx.globalAlpha = 0.6

    ctx.fillRect(
        -width/4,
        -height/2,
        width/2,
        height
    )

    ctx.restore()
}

// Fourni par ChatGPT
function drawPixelFlame(
    ctx, x, y, frame,
    pixelSize = 2,
    flipped = false
){
    const pattern = FIRE_FRAMES[frame % FIRE_FRAMES.length]

    const width = pattern[0].length
    const height = pattern.length

    const ox = Math.round(x - width*pixelSize/2)
    const oy = Math.round(y - height*pixelSize)

    ctx.save()

    for (let row = 0; row < height; row++){
        for (let col = 0; col < width; col++){
            const color = FIRE_PALETTE[Number(pattern[row][col])]

            if (!color) continue

            const px = flipped ? width - 1 - col : col

            ctx.fillStyle = color

            ctx.fillRect(
                ox + px*pixelSize,
                oy + row*pixelSize,
                pixelSize,
                pixelSize
            )
        }
    }

    ctx.restore()
}

// Fourni par ChatGPT
function drawProjectileFire(ctx, projectile, time){
    const frame = Math.floor(time/75) % PROJECTILE_FIRE_FRAMES.length
    const flame = PROJECTILE_FIRE_FRAMES[frame]
    const width = Math.round(projectile.width + 4*projectile.size)
    const height = Math.round(width*flame.height/flame.width)

    // La flamme enveloppe la pointe et s'étire vers l'arrière le long des flancs.
    const nose = Math.round(projectile.height/2)
    ctx.save()
    ctx.translate(Math.round(projectile.x), Math.round(projectile.y))
    ctx.rotate(projectile.angle)
    ctx.drawImage(flame, -Math.round(width/2), -nose - Math.round(width*0.2), width, height)
    ctx.restore()
}

// Fourni par ChatGPT
function drawBurningEffect(ctx, entity, time){
    if(entity instanceof Projectile) return drawProjectileFire(ctx, entity, time)

    const { x, y, width: w, height: h } = entity

    const frame = Math.floor(time/110)
    const pixelSize = Math.max(1, Math.round(2*entity.size))

    // Aile gauche.
    drawPixelFlame(ctx, x - w*0.35, y + h*0.275, frame, pixelSize)

    // Aile droite.
    drawPixelFlame(ctx, x + w*0.325, y + h*0.375, frame + 1, pixelSize, true)

    // Partie inférieure de la coque.
    drawPixelFlame(ctx, x - w*0.05, y + h*0.55, frame + 2, pixelSize)

    // Braises qui s'élèvent.
    ctx.save()

    for (let i = 0; i < 5; i++){
        const progress = (time/850 + i*0.213)%1

        const ex = x
            + Math.sin(i*12.7)*w*0.4
            + Math.sin(progress*4 + i)*3

        const ey = y + h*0.25 - progress*h*0.725

        ctx.fillStyle = FIRE_PALETTE[2 + i%2]

        ctx.fillRect(
            Math.round(ex),
            Math.round(ey),
            pixelSize,
            pixelSize
        )
    }

    ctx.restore()
}

const GOLD_BARRIER = { color: "#FFB51F", highlight: "#FFF6A4" }
const PURPLE_BARRIER = { color: "#A153FF", highlight: "#F1BCFF" }

// Fourni par ChatGPT
function drawBarrierEffect(ctx, entity, time, { color, highlight }, offset = 0){
    const x = Math.round(entity.x)
    const y = Math.round(entity.y)
    const radius = 2*Math.ceil(Math.max(entity.width, entity.height)/4) + 8 + offset
    const phase = time/650 + (offset ? Math.PI/2 : 0)

    ctx.save()

    // Le halo se concentre sur le bord pour garder le sprite lisible.
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius + 4)
    glow.addColorStop(0, color + "00")
    glow.addColorStop(0.55, color + "11")
    glow.addColorStop((radius - 1)/(radius + 4), color + "99")
    glow.addColorStop(1, color + "00")
    ctx.globalAlpha = 0.85 + 0.15*Math.sin(phase*2)
    ctx.fillStyle = glow
    drawPixelCircle(ctx, x, y, radius + 4)

    const rim = ctx.createLinearGradient(x, y - radius, x, y + radius)
    rim.addColorStop(0, highlight)
    rim.addColorStop(0.45, color)
    rim.addColorStop(0.8, color)
    rim.addColorStop(1, highlight)
    ctx.globalAlpha = 1
    ctx.fillStyle = rim
    drawPixelCircle(ctx, x, y, radius, 2)

    // Deux éclats suivent le contour sur la grille de pixels.
    for(let i = 0; i < 2; i++){
        const angle = phase + i*Math.PI
        const sx = x + Math.round((radius - 1)*Math.cos(angle))
        const sy = y + Math.round((radius - 1)*Math.sin(angle))
        const size = 2 + Math.round(1 + Math.sin(3*angle))
        ctx.fillStyle = highlight
        ctx.fillRect(sx - size, sy - 1, 2*size, 2)
        ctx.fillRect(sx - 1, sy - size, 2, 2*size)
        ctx.fillStyle = "#FFFFFF"
        ctx.fillRect(sx - 1, sy - 1, 2, 2)
    }
    ctx.restore()
}

// Fourni par ChatGPT
function drawStunEffect(ctx, entity, time){
    const { x, width: w, height: h } = entity
    const y = entity.y - h*0.7

    const pixelSize = Math.max(
        1,
        Math.round(entity.size)
    )

    const radiusX = w*0.525
    const radiusY = h*0.15

    const starCount = 3
    const orbitSpeed = 4

    // Images distinctes de l'animation.
    const t = Math.floor(time/65)*0.065
    const phase = t*orbitSpeed

    ctx.save()

    // Orbite elliptique pixelisée.
    ctx.fillStyle = "#806021"

    for (let i = 0; i < 48; i++){
        const angle = i*Math.PI*2/48

        ctx.fillRect(
            Math.round(x + Math.cos(angle)*radiusX),
            Math.round(y + Math.sin(angle)*radiusY),
            pixelSize,
            pixelSize
        )
    }

    // Étoiles en orbite.
    for (let i = 0; i < starCount; i++){
        const angle = phase + i*Math.PI*2/starCount

        const sx = Math.round(
            x + Math.cos(angle)*radiusX
        )

        const sy = Math.round(
            y + Math.sin(angle)*radiusY
        )

        for (let row = 0; row < STUN_STAR.length; row++){
            for (let col = 0; col < STUN_STAR[row].length; col++){
                const color =
                    STUN_PALETTE[Number(STUN_STAR[row][col])]

                if (!color) continue

                ctx.fillStyle = color

                ctx.fillRect(
                    sx + (col - 2)*pixelSize,
                    sy + (row - 2)*pixelSize,
                    pixelSize,
                    pixelSize
                )
            }
        }
    }

    ctx.restore()
}

// Fourni par ChatGPT
function getSlowedFrame(frame, time){
    const w = frame.naturalWidth || frame.width
    const h = frame.naturalHeight || frame.height

    if (!w || !h) return frame
    if (frame.complete === false) return frame

    if (slowEffectCanvas.width !== w ||
        slowEffectCanvas.height !== h){
        slowEffectCanvas.width = w
        slowEffectCanvas.height = h
    }

    const ctx = slowEffectCtx

    ctx.clearRect(0, 0, w, h)

    ctx.save()

    // Dessiner le sprite d'origine.
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(frame, 0, 0)

    // Faire varier lentement l'opacité de façon périodique.
    const period = 1600
    const pulse = 0.5 + 0.5*Math.sin(time*2*Math.PI/period)

    const opacity = 0.12 + 0.4*pulse

    // Appliquer la couleur uniquement à la silhouette.
    ctx.globalCompositeOperation = "source-atop"
    ctx.globalAlpha = opacity
    ctx.fillStyle = "#29BFFF"

    ctx.fillRect(0, 0, w, h)

    ctx.restore()

    return slowEffectCanvas
}

// Fourni par ChatGPT
function drawPixelSnowflake(ctx, x, y, frame, pixelSize = 1){
    const pattern = SNOWFLAKE_FRAMES[
        frame % SNOWFLAKE_FRAMES.length
    ]

    const width = pattern[0].length
    const height = pattern.length

    const ox = Math.round(x - width*pixelSize/2)
    const oy = Math.round(y - height*pixelSize/2)

    ctx.save()

    for (let row = 0; row < height; row++){
        for (let col = 0; col < width; col++){
            const color = SNOW_PALETTE[Number(pattern[row][col])]

            if (!color) continue

            ctx.fillStyle = color

            ctx.fillRect(
                ox + col*pixelSize,
                oy + row*pixelSize,
                pixelSize,
                pixelSize
            )
        }
    }

    ctx.restore()
}

// Fourni par ChatGPT
function drawSlowedEffect(ctx, entity, time){
    const { x, y, width: w, height: h } = entity

    const frame = Math.floor(time/200)
    const pixelSize = Math.max(1, Math.round(entity.size))

    const positions = [
        [-0.32, -0.12],
        [ 0.35,  0.08],
        [-0.25,  0.30],
        [ 0.15, -0.35],
        [ 0.10,  0.38]
    ]

    for (let i = 0; i < positions.length; i++){
        const [px, py] = positions[i]

        const driftX = Math.sin(time/400 + i*2.1)*w*0.04
        const driftY = Math.cos(time/400 + i*2.1)*h*0.04

        drawPixelSnowflake(
            ctx,
            x + px*w + driftX,
            y + py*h + driftY,
            frame + i,
            pixelSize
        )
    }
}


// Fourni par ChatGPT
function drawCriticalIcon(ctx, x, y, radius){
    const spikes = 12

    ctx.beginPath()

    for (let i = 0; i < spikes*2; i++){
        const angle = i*Math.PI/spikes

        const r = i%2 === 0
            ? radius
            : radius*0.45

        const px = x + Math.cos(angle)*r
        const py = y + Math.sin(angle)*r

        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
    }

    ctx.closePath()
    ctx.stroke()
    ctx.fill()
}
