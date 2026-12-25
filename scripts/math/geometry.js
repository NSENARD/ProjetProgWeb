// Handmade: Classic
function distancePointCircle(x, y, cx, cy, radius){
    return Math.max(0, Math.hypot(x - cx, y - cy) - radius)
}

// Handmade: Classic
function circleCollision(x1, y1, r1, x2, y2, r2) {
    return (x2 - x1)**2 + (y2 - y1)**2 <= (r1 + r2)**2
}

// Partially Handmade
// Instead of checking collisions between two rotated rectangles,
// we express both rectangles in the local coordinate system of rectangle 1.

// First, translate the coordinate system by (-x1, -y1).
// Then, rotate the entire system by -angle1.

// Using the rotation matrix R(-angle1):
// x' =  dx*cos(angle1) + dy*sin(angle1)
// y' = -dx*sin(angle1) + dy*cos(angle1)

// Rectangle 1 is now centered at (0, 0) with an angle of 0.
// Rectangle 2 is centered at (x', y') with an angle of angle2 - angle1.

// Since translations and rotations preserve distances and intersections,
// the collision result remains unchanged.

// Finally, we apply the Separating Axis Theorem (SAT). This is where ChatGPT helped us.
// We project both rectangles onto their four local axes.
// If the distance between their projected centers exceeds the sum
// of their projected half-lengths on any axis, there is no collision.
function rectangleCollision(
    x1, y1, w1, h1, angle1,
    x2, y2, w2, h2, angle2
){
    const dx = x2 - x1
    const dy = y2 - y1

    const cos = Math.cos(angle1)
    const sin = Math.sin(angle1)

    const x = dx*cos + dy*sin
    const y = -dx*sin + dy*cos

    const angle = angle2 - angle1

    const c = Math.cos(angle)
    const s = Math.sin(angle)

    const absC = Math.abs(c)
    const absS = Math.abs(s)

    // Half dimensions.
    const a = w1/2
    const b = h1/2
    const p = w2/2
    const q = h2/2

    // ChatGPT intervened here.
    // Projection onto rectangle 1's X-axis.
    if(Math.abs(x) > a + p*absC + q*absS)
        return false

    // Projection onto rectangle 1's Y-axis.
    if(Math.abs(y) > b + p*absS + q*absC)
        return false

    // Projection onto rectangle 2's X-axis.
    if(Math.abs(x*c + y*s) > p + a*absC + b*absS)
        return false

    // Projection onto rectangle 2's Y-axis.
    if(Math.abs(-x*s + y*c) > q + a*absS + b*absC)
        return false

    return true
}

// Given by ChatGPT
function circleRectangleCollision(
    cx, cy, r,
    rx, ry, rw, rh, angle
) {
    const dx = cx - rx
    const dy = cy - ry

    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    // Transform circle center into rectangle coordinates
    const x = dx*cos + dy*sin
    const y = -dx*sin + dy*cos

    // Find closest point on rectangle
    const closestX = Math.max(-rw/2, Math.min(x, rw/2))
    const closestY = Math.max(-rh/2, Math.min(y, rh/2))

    const distX = x - closestX
    const distY = y - closestY

    return distX * distX + distY * distY <= r * r
}

// Handmade: Factory function
function detectCircleCollision(circle, hitbox){
    switch (hitbox.shape) {
        case "rectangle":
            return circleRectangleCollision(
                circle.cx, circle.cy, circle.radius,
                hitbox.x, hitbox.y, hitbox.width, hitbox.height, hitbox.angle
            )

        case "circle":
            return circleCollision(
                circle.cx, circle.cy, circle.radius,
                hitbox.x, hitbox.y, hitbox.width/2
            )

        default:
            return false
    }
}

// Handmade: Factory function
function detectCollision(hitbox1, hitbox2){
    switch (hitbox1.shape) {
        case "rectangle":
            switch (hitbox2.shape) {
                case "rectangle":
                    return rectangleCollision(
                        hitbox1.x, hitbox1.y, hitbox1.width, hitbox1.height, hitbox1.angle,
                        hitbox2.x, hitbox2.y, hitbox2.width, hitbox2.height, hitbox2.angle
                    )

                case "circle":
                    return circleRectangleCollision(
                        hitbox2.x, hitbox2.y, hitbox2.width / 2,
                        hitbox1.x, hitbox1.y, hitbox1.width, hitbox1.height, hitbox1.angle
                    )

                default:
                    return false
            }

        case "circle":
            switch (hitbox2.shape) {
                case "rectangle":
                    return circleRectangleCollision(
                        hitbox1.x, hitbox1.y, hitbox1.width/2,
                        hitbox2.x, hitbox2.y, hitbox2.width, hitbox2.height, hitbox2.angle
                    )

                case "circle":
                    return circleCollision(
                        hitbox1.x, hitbox1.y, hitbox1.width/2,
                        hitbox2.x, hitbox2.y, hitbox2.width/2
                    )

                default:
                    return false
            }

        default:
            return false
    }
}

// Given by ChatGPT
function rayInLocalSpace(ray, hitbox) {
    const angle = hitbox.angle

    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    const dx = ray.x - hitbox.x
    const dy = ray.y - hitbox.y

    const [ux, uy] = ray.vector

    return {
        x: dx * cos + dy * sin,
        y: -dx * sin + dy * cos,
        ux: ux * cos + uy * sin,
        uy: -ux * sin + uy * cos
    }
}

// Given by ChatGPT
function intersectRayCircle(ray, hitbox) {
    const [ux, uy] = ray.vector

    const dx = ray.x - hitbox.x
    const dy = ray.y - hitbox.y

    const radius = hitbox.width/2

    const b = dx * ux + dy * uy
    const c = dx * dx + dy * dy - radius * radius

    // Origin is inside the circle.
    if (c <= 0) return 0

    // Ray is pointing away from the circle.
    if (b >= 0) return null

    const delta = b * b - c

    if (delta < 0) return null

    return c / (-b + Math.sqrt(delta))
}

// Given by ChatGPT
function intersectRayRect(ray, hitbox) {
    const { x, y, ux, uy } = rayInLocalSpace(ray, hitbox)

    const hw = hitbox.width/2
    const hh = hitbox.height/2

    let tMin = 0
    let tMax = Infinity

    const axes = [
        [x, ux, hw],
        [y, uy, hh]
    ]

    for (const [position, direction, extent] of axes) {

        // Ray is parallel to this axis's boundaries.
        if (direction === 0) {
            if (Math.abs(position) > extent)
                return null

            continue
        }

        let t1 = (-extent - position) / direction
        let t2 = ( extent - position) / direction

        if (t1 > t2)
            [t1, t2] = [t2, t1]

        tMin = Math.max(tMin, t1)
        tMax = Math.min(tMax, t2)

        if (tMin > tMax)
            return null
    }

    return tMin
}

// Handmade: Factory function
function intersectRayShape(ray, hitbox){
    switch (hitbox.shape) {
        case "circle": return intersectRayCircle(ray, hitbox)
        case "rectangle": return intersectRayRect(ray, hitbox)
        default: throw new Error(`Unsupported hitbox: ${hitbox.shape}`)
    }
}

