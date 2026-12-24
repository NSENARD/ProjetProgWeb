const slowEffectCanvas = document.createElement("canvas");
const slowEffectCtx = slowEffectCanvas.getContext("2d");

const SNOW_PALETTE = [
    null,
    "#55BCEB",
    "#A5E3FF",
    "#F0FCFF"
];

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
];

const FIRE_PALETTE = [
    null,
    "#B52A15",
    "#FF651C",
    "#FFD36A"
];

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
];

const STUN_PALETTE = [
    null,
    "#D99B26",
    "#FFD84A",
    "#FFF4BC"
];

const STUN_STAR = [
    "..1..",
    "..2..",
    "12321",
    "..2..",
    "..1.."
];

// Given by ChatGPT
function drawRotatedImage(ctx, image, x, y, width, height, angle) {
    // Align the sprite edges to the canvas grid, keeping the rotation pivot centered.
    const w = Math.round(width);
    const h = Math.round(height);
    const left = Math.round(x + (width - w) / 2);
    const top = Math.round(y + (height - h) / 2);

    ctx.save();
    ctx.translate(left + w / 2, top + h / 2);
    ctx.rotate(angle);
    ctx.drawImage(image, -w / 2, -h / 2, w, h);
    ctx.restore();
}

// Given by ChatGPT
function drawPixelCircle(ctx, x, y, radius, thickness = radius) {
    // Fill horizontal spans on a two-pixel grid. A thinner fill leaves a hollow ring.
    const outer = Math.round(radius/2);
    const inner = Math.max(0, outer - Math.ceil(thickness/2));
    for(let row = -outer; row < outer; row++){
        const dy = row + 0.5;
        const edge = 2*Math.round(Math.sqrt(outer**2 - dy**2));
        const gap = Math.abs(dy) < inner ? 2*Math.round(Math.sqrt(inner**2 - dy**2)) : 0;
        if(gap === 0) {
            ctx.fillRect(x - edge, y + 2*row, 2*edge, 2);
        } else {
            ctx.fillRect(x - edge, y + 2*row, edge - gap, 2);
            ctx.fillRect(x + gap, y + 2*row, edge - gap, 2);
        }
    }
}

// Given by ChatGPT
function drawPixelExplosion(ctx, x, y, radius, progress, visuals) {
    const { fire = [], sparks = [] } = visuals;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.globalAlpha *= 1 - progress**2;

    // The white-hot center breaks apart into smaller, cooling bursts.
    const spread = radius*(1 - (1 - progress)**2);
    const size = radius*(0.10 + 0.22*Math.sin(Math.PI*progress))*(1 - progress);
    for(let layer = 0; layer < fire.length; layer++){
        const heat = layer/fire.length;
        const r = size*(1 - heat*0.8 - progress*heat);
        if(r < 1) break;
        ctx.fillStyle = fire[layer];
        for(let i = 0; i < 9; i++){
            const angle = i*2*Math.PI/9 + 0.2;
            const distance = spread*(0.20 + 0.10*Math.sin(i*4))*(1 - 0.6*heat);
            const dx = 2*Math.round(Math.cos(angle)*distance/2);
            const dy = 2*Math.round(Math.sin(angle)*distance/2);
            drawPixelCircle(ctx, dx, dy, r*(0.7 + 0.2*Math.cos(i*5)));
        }
    }

    // Keep spark directions stable across frames, including when the game is paused.
    for(let i = 0; i < 24; i++){
        const angle = i*2.4;
        const distance = spread*(0.72 + 0.25*Math.sin(i*7));
        for(let j = 0; j < sparks.length; j++){
            const d = distance - (sparks.length - 1 - j)*4;
            const dx = 2*Math.round(Math.cos(angle)*d/2);
            const dy = 2*Math.round(Math.sin(angle)*d/2);
            ctx.fillStyle = sparks[j];
            ctx.fillRect(dx - 2, dy - 2, 4, 4);
        }
    }
    ctx.restore();
}

// Given by ChatGPT
function drawHPBar(ctx, entity) {
    if (!(entity instanceof DamageableEntity)) return;
    if (!entity.isAlive) return;

    const ratio = clamp(0, entity.hpPercentage, 1);

    // Hide the HP bar when the entity is at full health.
    if (ratio >= 1) return;

    const width = Math.max(1, Math.round(entity.width));
    const height = 6;
    const border = 2;
    const offset = 8;

    const x = Math.round(entity.x - width/2);
    const y = Math.round(
        entity.y - entity.height/2 - offset - height
    );

    const fillWidth = Math.max(1, Math.floor(width*ratio));

    ctx.save();

    // Black outline.
    ctx.fillStyle = "#101010";
    ctx.fillRect(
        x - border,
        y - border,
        width + 2*border,
        height + 2*border
    );

    // Empty HP bar.
    ctx.fillStyle = "#481b24";
    ctx.fillRect(x, y, width, height);

    // Remaining HP.
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(x, y, fillWidth, height);

    // Top highlight.
    ctx.fillStyle = "#f87171";
    ctx.fillRect(x, y, fillWidth, 2);

    // Bottom shadow.
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(x, y + height - 2, fillWidth, 2);

    ctx.restore();
}

// Given by ChatGPT
function drawPixelFire(ctx, entity, palette, time) {
    if (!palette || palette.length < 4) return;

    const { size, width, height, vector } = entity;
    const [vx, vy] = vector;
    const norm = Math.hypot(vx, vy);

    if (norm === 0) return;

    // Fire extends opposite to movement.
    const ux = -vx/norm;
    const uy = -vy/norm;

    // Perpendicular vector.
    const nx = -uy;
    const ny = ux;

    const pixelSize = 2;

    const anchorDistance = 0.3*Math.min(width, height);

    const ox = entity.x + ux*anchorDistance;
    const oy = entity.y + uy*anchorDistance;

    const length = height*1.3;
    const halfWidth = width*0.4;

    // Quantized animation at 20 FPS.
    const frame = Math.floor(time/50);
    const phase = frame*0.35;

    const endX = ox + ux*length;
    const endY = oy + uy*length;

    const padding = halfWidth*1.5 + pixelSize;

    // World-aligned pixel grid.
    const minX = Math.floor(
        (Math.min(ox, endX) - padding)/pixelSize
    )*pixelSize;

    const maxX = Math.ceil(
        (Math.max(ox, endX) + padding)/pixelSize
    )*pixelSize;

    const minY = Math.floor(
        (Math.min(oy, endY) - padding)/pixelSize
    )*pixelSize;

    const maxY = Math.ceil(
        (Math.max(oy, endY) + padding)/pixelSize
    )*pixelSize;

    ctx.save();

    for (let x = minX; x < maxX; x += pixelSize) {
        for (let y = minY; y < maxY; y += pixelSize) {
            const dx = x + pixelSize/2 - ox;
            const dy = y + pixelSize/2 - oy;

            const longitudinal = dx*ux + dy*uy;
            const lateral = dx*nx + dy*ny;

            const t = longitudinal/length;

            if (t < 0 || t >= 1) continue;

            // Flame taper and animated turbulence.
            const currentWidth =
                halfWidth
                * (1 - t)**0.7
                * (1 + 0.15*Math.sin(t*22 - phase));

            // Lateral deformation.
            const displacement =
                5*size*t*Math.sin(t*14 - phase);

            const r = Math.abs(
                lateral - displacement
            )/currentWidth;

            if (r >= 1) continue;

            // Temperature decreases towards the edges
            // and towards the tip of the flame.
            const temperature = (1 - r)*(1 - 0.55*t);

            let index;

            if (temperature > 0.72) index = 3;
            else if (temperature > 0.45) index = 2;
            else if (temperature > 0.20) index = 1;
            else index = 0;

            ctx.fillStyle = palette[index];
            ctx.fillRect(x, y, pixelSize, pixelSize);
        }
    }

    ctx.restore();
}

// Given by ChatGPT
function drawBulletGlow(ctx, bullet, x, y) {
    if (!bullet.isCritical) return;

    const { width, height } = bullet;

    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(bullet.angle);

    ctx.globalCompositeOperation = "lighter";

    ctx.shadowColor = "#FFAA00";
    ctx.shadowBlur = 12 * bullet.size;

    ctx.fillStyle = "#FFAA00";
    ctx.globalAlpha = 0.6;

    ctx.fillRect(
        -width/4,
        -height/2,
        width/2,
        height
    );

    ctx.restore();
}

// Given by ChatGPT
function drawPixelBullet(ctx, bullet) {
    const x = Math.round(bullet.x);
    const y = Math.round(bullet.y);
    drawBulletGlow(ctx, bullet, x, y);

    const { width, height, vector, isCritical } = bullet;
    const [ux, uy] = vector;
    const hw = width/2;
    const hh = height/2;

    const radius = Math.hypot(hw, hh);

    const pixelSize = 1;

    ctx.save();

    const outline = isCritical ? "#B45309" : "#164E83";
    const body = isCritical ? "#FBBF24" : "#38BDF8";
    const core = isCritical ? "#FFF1A8" : "#E0FAFF";

    for (
        let px = Math.floor(x - radius);
        px < Math.ceil(x + radius);
        px += pixelSize
    ) {
        for (
            let py = Math.floor(y - radius);
            py < Math.ceil(y + radius);
            py += pixelSize
        ) {
            const dx = px + pixelSize/2 - x;
            const dy = py + pixelSize/2 - y;

            // Convert the pixel to bullet-local coordinates.
            const forward = (dx*ux + dy*uy)/hh;
            const lateral = Math.abs(-dx*uy + dy*ux)/hw;

            if (Math.abs(forward) >= 1 || lateral >= 1)
                continue;

            // Taper the nose of the bullet.
            if (forward > 0.65 && lateral > 0.5)
                continue;

            if (lateral < 0.35 && Math.abs(forward) < 0.65)
                ctx.fillStyle = core;

            else if (lateral < 0.65)
                ctx.fillStyle = body;

            else
                ctx.fillStyle = outline;

            ctx.fillRect(px, py, pixelSize, pixelSize);
        }
    }

    ctx.restore();
}

// Given by ChatGPT
function drawPixelFlame(
    ctx, x, y, frame,
    pixelSize = 2,
    flipped = false
) {
    const pattern = FIRE_FRAMES[frame % FIRE_FRAMES.length];

    const width = pattern[0].length;
    const height = pattern.length;

    const ox = Math.round(x - width*pixelSize/2);
    const oy = Math.round(y - height*pixelSize);

    ctx.save();

    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            const color = FIRE_PALETTE[Number(pattern[row][col])];

            if (!color) continue;

            const px = flipped ? width - 1 - col : col;

            ctx.fillStyle = color;

            ctx.fillRect(
                ox + px*pixelSize,
                oy + row*pixelSize,
                pixelSize,
                pixelSize
            );
        }
    }

    ctx.restore();
}

// Given by ChatGPT
function drawBurningEffect(ctx, entity, time) {
    const { x, y, width: w, height: h } = entity;

    const frame = Math.floor(time/110);
    const pixelSize = Math.max(1, Math.round(2*entity.size));

    // Left wing.
    drawPixelFlame(ctx, x - w*0.35, y + h*0.275, frame, pixelSize);

    // Right wing.
    drawPixelFlame(ctx, x + w*0.325, y + h*0.375, frame + 1, pixelSize, true);

    // Lower hull.
    drawPixelFlame(ctx, x - w*0.05, y + h*0.55, frame + 2, pixelSize);

    // Rising embers.
    ctx.save();

    for (let i = 0; i < 5; i++) {
        const progress = (time/850 + i*0.213)%1;

        const ex = x
            + Math.sin(i*12.7)*w*0.4
            + Math.sin(progress*4 + i)*3;

        const ey = y + h*0.25 - progress*h*0.725;

        ctx.fillStyle = FIRE_PALETTE[2 + i%2];

        ctx.fillRect(
            Math.round(ex),
            Math.round(ey),
            pixelSize,
            pixelSize
        );
    }

    ctx.restore();
}

// Given by ChatGPT
function drawStunEffect(ctx, entity, time) {
    const { x, width: w, height: h } = entity;
    const y = entity.y - h*0.7;

    const pixelSize = Math.max(
        1,
        Math.round(entity.size)
    );

    const radiusX = w*0.525;
    const radiusY = h*0.15;

    const starCount = 3;
    const orbitSpeed = 4;

    // Discrete animation frames.
    const t = Math.floor(time/65)*0.065;
    const phase = t*orbitSpeed;

    ctx.save();

    // Pixelated elliptical orbit.
    ctx.fillStyle = "#806021";

    for (let i = 0; i < 48; i++) {
        const angle = i*Math.PI*2/48;

        ctx.fillRect(
            Math.round(x + Math.cos(angle)*radiusX),
            Math.round(y + Math.sin(angle)*radiusY),
            pixelSize,
            pixelSize
        );
    }

    // Orbiting stars.
    for (let i = 0; i < starCount; i++) {
        const angle = phase + i*Math.PI*2/starCount;

        const sx = Math.round(
            x + Math.cos(angle)*radiusX
        );

        const sy = Math.round(
            y + Math.sin(angle)*radiusY
        );

        for (let row = 0; row < STUN_STAR.length; row++) {
            for (let col = 0; col < STUN_STAR[row].length; col++) {
                const color =
                    STUN_PALETTE[Number(STUN_STAR[row][col])];

                if (!color) continue;

                ctx.fillStyle = color;

                ctx.fillRect(
                    sx + (col - 2)*pixelSize,
                    sy + (row - 2)*pixelSize,
                    pixelSize,
                    pixelSize
                );
            }
        }
    }

    ctx.restore();
}

// Given by ChatGPT
function getSlowedFrame(frame, time) {
    const w = frame.naturalWidth || frame.width;
    const h = frame.naturalHeight || frame.height;

    if (!w || !h) return frame;
    if (frame.complete === false) return frame;

    if (slowEffectCanvas.width !== w ||
        slowEffectCanvas.height !== h) {
        slowEffectCanvas.width = w;
        slowEffectCanvas.height = h;
    }

    const ctx = slowEffectCtx;

    ctx.clearRect(0, 0, w, h);

    ctx.save();

    // Draw the original sprite.
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(frame, 0, 0);

    // Slowly pulsating opacity.
    const period = 1600;
    const pulse = 0.5 + 0.5*Math.sin(time*2*Math.PI/period);

    const opacity = 0.12 + 0.4*pulse;

    // Apply the color exclusively to the silhouette.
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha = opacity;
    ctx.fillStyle = "#29BFFF";

    ctx.fillRect(0, 0, w, h);

    ctx.restore();

    return slowEffectCanvas;
}

// Given by ChatGPT
function drawPixelSnowflake(ctx, x, y, frame, pixelSize = 1) {
    const pattern = SNOWFLAKE_FRAMES[
        frame % SNOWFLAKE_FRAMES.length
    ];

    const width = pattern[0].length;
    const height = pattern.length;

    const ox = Math.round(x - width*pixelSize/2);
    const oy = Math.round(y - height*pixelSize/2);

    ctx.save();

    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            const color = SNOW_PALETTE[Number(pattern[row][col])];

            if (!color) continue;

            ctx.fillStyle = color;

            ctx.fillRect(
                ox + col*pixelSize,
                oy + row*pixelSize,
                pixelSize,
                pixelSize
            );
        }
    }

    ctx.restore();
}

// Given by ChatGPT
function drawSlowedEffect(ctx, entity, time) {
    const { x, y, width: w, height: h } = entity;

    const frame = Math.floor(time/200);
    const pixelSize = Math.max(1, Math.round(entity.size));

    const positions = [
        [-0.32, -0.12],
        [ 0.35,  0.08],
        [-0.25,  0.30],
        [ 0.15, -0.35],
        [ 0.10,  0.38]
    ];

    for (let i = 0; i < positions.length; i++) {
        const [px, py] = positions[i];

        const driftX = Math.sin(time/400 + i*2.1)*w*0.04;
        const driftY = Math.cos(time/400 + i*2.1)*h*0.04;

        drawPixelSnowflake(
            ctx,
            x + px*w + driftX,
            y + py*h + driftY,
            frame + i,
            pixelSize
        );
    }
}
