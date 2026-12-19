import type { SurfaceShape } from '@/components/animations/PageEffects/effectSurfaces';

/** Whether the shape is solid at a point of its box (outside the box is open air). */
export function isSolid(shape: SurfaceShape, x: number, y: number): boolean {
    const column = Math.floor(x);
    const row = Math.floor(y);
    if (column < 0 || row < 0 || column >= shape.width || row >= shape.height) {
        return false;
    }
    return shape.solid[row * shape.width + column] === 1;
}

/**
 * The y of the topmost solid pixel in each column, or -1 where a column has
 * none: the outline falling snow meets first.
 */
export function topProfileOf(shape: SurfaceShape): Float32Array {
    const profile = new Float32Array(shape.width).fill(-1);
    for (let column = 0; column < shape.width; column++) {
        for (let row = 0; row < shape.height; row++) {
            if (shape.solid[row * shape.width + column] === 1) {
                profile[column] = row;
                break;
            }
        }
    }
    return profile;
}

/**
 * The first solid row at `x` from `fromY` down to `toY` (inclusive): the edge a
 * piece of snow falling straight down that column meets. Null if it meets none.
 */
export function firstSolidRowBelow(
    shape: SurfaceShape,
    x: number,
    fromY: number,
    toY: number
): number | null {
    const start = Math.max(0, Math.floor(fromY));
    const end = Math.min(shape.height - 1, Math.floor(toY));
    for (let row = start; row <= end; row++) {
        if (isSolid(shape, x, row)) {
            return row;
        }
    }
    return null;
}

/**
 * The nearest open x within `reachPx` either side of a point inside the
 * shape, where the rows from `y` down to `y + depth` are both clear, or null
 * if there is none that close. Used to push snow (whose body spans those rows)
 * out of a letter that has been moved onto it.
 */
export function nearestOpenX(
    shape: SurfaceShape,
    x: number,
    y: number,
    depth: number,
    reachPx: number
): number | null {
    const isOpen = (candidateX: number) =>
        !isSolid(shape, candidateX, y) &&
        !isSolid(shape, candidateX, y + depth);
    for (let distance = 1; distance <= reachPx; distance++) {
        if (isOpen(x - distance)) {
            return x - distance;
        }
        if (isOpen(x + distance)) {
            return x + distance;
        }
    }
    return null;
}
