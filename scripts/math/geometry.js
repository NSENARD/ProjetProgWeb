function distancePointCircle(x, y, cx, cy, radius){
    const dx = x - cx;
    const dy = y - cy;
    const distance = Math.hypot(dx, dy);
    return Math.max(0, distance - radius);
}

function circleCollision(x1, y1, r1, x2, y2, r2) {
    return (x2 - x1)**2 + (y2 - y1)**2 <= (r1 + r2)**2;
}

// Given by ChatGPT
function rectangleCollision(
    x1, y1, w1, h1, angle1,
    x2, y2, w2, h2, angle2
) {
    const c1 = Math.cos(angle1);
    const s1 = Math.sin(angle1);
    const c2 = Math.cos(angle2);
    const s2 = Math.sin(angle2);

    const u1 = [c1, s1];
    const v1 = [-s1, c1];

    const u2 = [c2, s2];
    const v2 = [-s2, c2];

    const dx = x2 - x1;
    const dy = y2 - y1;

    const dot = (a, b) => a[0]*b[0] + a[1]*b[1];

    for (const axis of [u1, v1, u2, v2]) {
        const distance = Math.abs(dx * axis[0] + dy * axis[1]);

        const r1 =
            w1 / 2 * Math.abs(dot(u1, axis)) +
            h1 / 2 * Math.abs(dot(v1, axis));

        const r2 =
            w2 / 2 * Math.abs(dot(u2, axis)) +
            h2 / 2 * Math.abs(dot(v2, axis));

        if (distance > r1 + r2) return false;
    }

    return true;
}

// Given by ChatGPT
function circleRectangleCollision(
    cx, cy, r,
    rx, ry, rw, rh, angle
) {
    const dx = cx - rx;
    const dy = cy - ry;

    const c = Math.cos(angle);
    const s = Math.sin(angle);

    // Transform circle center into rectangle coordinates
    const x = dx * c + dy * s;
    const y = -dx * s + dy * c;

    // Find closest point on rectangle
    const closestX = Math.max(-rw / 2, Math.min(x, rw / 2));
    const closestY = Math.max(-rh / 2, Math.min(y, rh / 2));

    const distX = x - closestX;
    const distY = y - closestY;

    return distX * distX + distY * distY <= r * r;
}

function detectCircleCollision(circle, hitbox){
    switch (hitbox.shape) {
        case "rectangle":
            return circleRectangleCollision(
                circle.cx, circle.cy, circle.radius,
                hitbox.x, hitbox.y, hitbox.width, hitbox.height, hitbox.angle
            );

        case "circle":
            return circleCollision(
                circle.cx, circle.cy, circle.radius,
                hitbox.x, hitbox.y, hitbox.width/2
            );

        default:
            return false;
    }
}

function detectCollision(hitbox1, hitbox2){
    switch (hitbox1.shape) {
        case "rectangle":
            switch (hitbox2.shape) {
                case "rectangle":
                    return rectangleCollision(
                        hitbox1.x, hitbox1.y, hitbox1.width, hitbox1.height, hitbox1.angle,
                        hitbox2.x, hitbox2.y, hitbox2.width, hitbox2.height, hitbox2.angle
                    );

                case "circle":
                    return circleRectangleCollision(
                        hitbox2.x, hitbox2.y, hitbox2.width / 2,
                        hitbox1.x, hitbox1.y, hitbox1.width, hitbox1.height, hitbox1.angle
                    );

                default:
                    return false;
            }

        case "circle":
            switch (hitbox2.shape) {
                case "rectangle":
                    return circleRectangleCollision(
                        hitbox1.x, hitbox1.y, hitbox1.width/2,
                        hitbox2.x, hitbox2.y, hitbox2.width, hitbox2.height, hitbox2.angle
                    );

                case "circle":
                    return circleCollision(
                        hitbox1.x, hitbox1.y, hitbox1.width/2,
                        hitbox2.x, hitbox2.y, hitbox2.width/2
                    );

                default:
                    return false;
            }

        default:
            return false;
    }
}

// Given by ChatGPT
function rayInLocalSpace(ray, hitbox) {
    const angle = hitbox.angle;

    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const dx = ray.x - hitbox.x;
    const dy = ray.y - hitbox.y;

    const [ux, uy] = ray.vector;

    return {
        x: dx * cos + dy * sin,
        y: -dx * sin + dy * cos,
        ux: ux * cos + uy * sin,
        uy: -ux * sin + uy * cos
    };
}

// Given by ChatGPT
function intersectRayCircle(ray, hitbox) {
    const [ux, uy] = ray.vector;

    const dx = ray.x - hitbox.x;
    const dy = ray.y - hitbox.y;

    const radius = hitbox.width/2;

    const b = dx * ux + dy * uy;
    const c = dx * dx + dy * dy - radius * radius;

    // Origin is inside the circle.
    if (c <= 0) return 0;

    // Ray is pointing away from the circle.
    if (b >= 0) return null;

    const delta = b * b - c;

    if (delta < 0) return null;

    return c / (-b + Math.sqrt(delta));
}

// Given by ChatGPT
function intersectRayRect(ray, hitbox) {
    const { x, y, ux, uy } = rayInLocalSpace(ray, hitbox);

    const hw = hitbox.width/2;
    const hh = hitbox.height/2;

    let tMin = 0;
    let tMax = Infinity;

    const axes = [
        [x, ux, hw],
        [y, uy, hh]
    ];

    for (const [position, direction, extent] of axes) {

        // Ray is parallel to this axis's boundaries.
        if (direction === 0) {
            if (Math.abs(position) > extent)
                return null;

            continue;
        }

        let t1 = (-extent - position) / direction;
        let t2 = ( extent - position) / direction;

        if (t1 > t2)
            [t1, t2] = [t2, t1];

        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);

        if (tMin > tMax)
            return null;
    }

    return tMin;
}

function intersectRayShape(ray, hitbox){
    switch (hitbox.shape) {
        case "circle": return intersectRayCircle(ray, hitbox);
        case "rectangle": return intersectRayRect(ray, hitbox);
        default: throw new Error(`Unsupported hitbox: ${hitbox.shape}`);
    }
}

