// How far each cell of the name has dissolved, 0 (solid type) to 1. The pointer
// raises it nearby and it slowly heals behind, leaving a short soft wake.

export type Point = { x: number; y: number };

export type Ripple = Point & { ageMs: number };

/** The most of the letter that dissolves: about half, an open checkerboard. */
export const DISSOLVE_PEAK = 0.55;
const DISSOLVE_EASE_MS = 70;
const HEAL_EASE_MS = 420;
/** Below the finest dither threshold, so nothing shows. */
const HEALED = 0.004;

/** The distance from (`x`, `y`) to the line between `from` and `to`. */
export function distanceToPath(
    x: number,
    y: number,
    from: Point,
    to: Point
): number {
    const pathX = to.x - from.x;
    const pathY = to.y - from.y;
    const lengthSquared = pathX * pathX + pathY * pathY;
    const along =
        lengthSquared === 0
            ? 0
            : ((x - from.x) * pathX + (y - from.y) * pathY) / lengthSquared;
    const nearest = Math.min(1, Math.max(0, along));
    return Math.hypot(
        x - from.x - pathX * nearest,
        y - from.y - pathY * nearest
    );
}

/** How far the pointer dissolves a cell `distance` away: a soft, wide fade. */
export function pointerDissolve(distance: number, radius: number): number {
    if (distance >= radius) {
        return 0;
    }
    const near = 1 - distance / radius;
    // Smoothstep: no hard rim and no sharp point in the middle.
    return DISSOLVE_PEAK * near * near * (3 - 2 * near);
}

/** Moves a cell's level toward `target`: quickly up, slowly back down. */
export function easeDissolve(
    level: number,
    target: number,
    elapsedMs: number
): number {
    const easeMs = target > level ? DISSOLVE_EASE_MS : HEAL_EASE_MS;
    const next = target + (level - target) * Math.exp(-elapsedMs / easeMs);
    return target === 0 && next < HEALED ? 0 : next;
}
