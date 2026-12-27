// scripts/math/geometry.js

// Certaines fonctions de géométrie ont été écrites par ChatGPT.
// Nous avons estimé que l'étude de ces fonctions
// nous demanderait beaucoup de temps. 
// C'est pourquoi nous avons fait appel à ChatGPT pour cette partie.

// Écrit à la main par Baha Zlitni
function distancePointCircle(x, y, cx, cy, radius){
    return Math.max(0, Math.hypot(x - cx, y - cy) - radius)
}

// Écrit à la main par Baha Zlitni
function circleCollision(x1, y1, r1, x2, y2, r2) {
    return (x2 - x1)**2 + (y2 - y1)**2 <= (r1 + r2)**2
}

// Écrit à la main par Baha Zlitni avec l'aide de ChatGPT pour le théorème des axes séparateurs (SAT)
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

    // Demi-largeurs et demi-hauteurs.
    const a = w1/2
    const b = h1/2
    const p = w2/2
    const q = h2/2

    // Projection sur l'axe X du rectangle 1.
    if(Math.abs(x) > a + p*absC + q*absS)
        return false

    // Projection sur l'axe Y du rectangle 1.
    if(Math.abs(y) > b + p*absS + q*absC)
        return false

    // Projection sur l'axe X du rectangle 2.
    if(Math.abs(x*c + y*s) > p + a*absC + b*absS)
        return false

    // Projection sur l'axe Y du rectangle 2.
    if(Math.abs(-x*s + y*c) > q + a*absS + b*absC)
        return false

    return true
}

// Fourni par ChatGPT
function circleRectangleCollision(
    cx, cy, r,
    rx, ry, rw, rh, angle
) {
    const dx = cx - rx
    const dy = cy - ry

    const cos = Math.cos(angle)
    const sin = Math.sin(angle)

    // Exprimer le centre du cercle dans le repère du rectangle.
    const x = dx*cos + dy*sin
    const y = -dx*sin + dy*cos

    // Trouver le point du rectangle le plus proche du centre du cercle.
    const closestX = Math.max(-rw/2, Math.min(x, rw/2))
    const closestY = Math.max(-rh/2, Math.min(y, rh/2))

    const distX = x - closestX
    const distY = y - closestY

    return distX * distX + distY * distY <= r * r
}

// Écrit à la main par Baha Zlitni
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

// Écrit à la main par Baha Zlitni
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

// Fourni par ChatGPT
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

// Fourni par ChatGPT
function intersectRayCircle(ray, hitbox) {
    const [ux, uy] = ray.vector

    const dx = ray.x - hitbox.x
    const dy = ray.y - hitbox.y

    const radius = hitbox.width/2

    const b = dx * ux + dy * uy
    const c = dx * dx + dy * dy - radius * radius

    // L'origine du rayon se trouve à l'intérieur du cercle.
    if (c <= 0) return 0

    // Le rayon s'éloigne du cercle.
    if (b >= 0) return null

    const delta = b * b - c

    if (delta < 0) return null

    return c / (-b + Math.sqrt(delta))
}

// Fourni par ChatGPT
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

        // Le rayon est parallèle aux limites définies sur cet axe.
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

// Écrit à la main par Baha Zlitni
function intersectRayShape(ray, hitbox){
    switch (hitbox.shape) {
        case "circle": return intersectRayCircle(ray, hitbox)
        case "rectangle": return intersectRayRect(ray, hitbox)
        default: throw new Error(`Unsupported hitbox: ${hitbox.shape}`)
    }
}

