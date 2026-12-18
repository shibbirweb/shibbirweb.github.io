// The pure maths behind the footer's dithered signature: an ordered (Bayer)
// threshold matrix, and the light field each pixel samples (a resting ambient
// sweep, the pointer's lamp, and the ripples a click or tap sends out).

const FULL_TURN = Math.PI * 2;

// The ambient light the letters rest at: mostly set by the GitHub activity of
// the day under each column (an empty day dithers to sparse ink, the busiest
// to solid ink with a touch of highlight), a little brighter at the top, with
// a faint diagonal sweep that drifts while the signature is lit.
export const AMBIENT_BASE = 0.06;
export const AMBIENT_ACTIVITY_RANGE = 0.5;
export const AMBIENT_VERTICAL_RANGE = 0.1;
export const AMBIENT_SWEEP = 0.04;
// How many sweep bands cross the wordmark, and how fast they drift.
const SWEEP_BANDS = 6;
const SWEEP_TILT = 0.8;
const SWEEP_SPEED_PER_MS = 0.0015;

// How far a ripple's ring reaches either side of its radius (as a share of the
// ring width) before it stops contributing, so far pixels skip the exp().
const RIPPLE_CUTOFF_WIDTHS = 3;

/**
 * Builds a Bayer ordered-dither matrix of `size` x `size` (a power of two),
 * flattened row by row, with each entry turned into a threshold in (0, 1).
 * Neighbouring thresholds are as far apart as possible, so any light level
 * dithers to an even, regular pattern instead of clumps.
 */
export function bayerThresholds(size: number): Float32Array {
    let matrix = [0];
    let matrixSize = 1;
    while (matrixSize < size) {
        const nextSize = matrixSize * 2;
        const next = new Array<number>(nextSize * nextSize);
        for (let row = 0; row < matrixSize; row++) {
            for (let column = 0; column < matrixSize; column++) {
                const value = matrix[row * matrixSize + column] * 4;
                next[row * nextSize + column] = value;
                next[row * nextSize + column + matrixSize] = value + 2;
                next[(row + matrixSize) * nextSize + column] = value + 3;
                next[(row + matrixSize) * nextSize + column + matrixSize] =
                    value + 1;
            }
        }
        matrix = next;
        matrixSize = nextSize;
    }
    const cellCount = matrixSize * matrixSize;
    return Float32Array.from(matrix, (value) => (value + 0.5) / cellCount);
}

/**
 * The resting light at a pixel, from its position as a share of the grid
 * (0..1 across, 0..1 down), the sweep clock, and the `activity` (0..1) of the
 * day under it.
 */
export function ambientLevel(
    across: number,
    down: number,
    timeMs: number,
    activity: number
): number {
    const sweep = Math.sin(
        across * FULL_TURN * SWEEP_BANDS +
            down * FULL_TURN * SWEEP_TILT -
            timeMs * SWEEP_SPEED_PER_MS
    );
    return (
        AMBIENT_BASE +
        AMBIENT_ACTIVITY_RANGE * activity +
        AMBIENT_VERTICAL_RANGE * (1 - down) +
        AMBIENT_SWEEP * sweep
    );
}

/**
 * The pointer lamp's falloff from `distanceSquared` (in squared cells) within
 * `radius` cells: 1 at the centre, easing smoothly to 0 at the rim.
 */
export function lampFalloff(distanceSquared: number, radius: number): number {
    const radiusSquared = radius * radius;
    if (distanceSquared >= radiusSquared) {
        return 0;
    }
    const remaining = 1 - distanceSquared / radiusSquared;
    return remaining * remaining;
}

/**
 * A ripple ring's light at `distance` cells from its centre: a soft band of
 * `width` cells around `radius`, scaled by `strength`.
 */
export function rippleLight(
    distance: number,
    radius: number,
    width: number,
    strength: number
): number {
    const offset = (distance - radius) / width;
    if (Math.abs(offset) > RIPPLE_CUTOFF_WIDTHS) {
        return 0;
    }
    return strength * Math.exp(-offset * offset);
}

/**
 * Ordered dithering to three tones: 0 (the letter's paper shows through),
 * 1 (ink) or 2 (highlight). A light level of 0 is all paper, 0.5 all ink and 1
 * all highlight; levels between mix the two nearest tones in the proportion
 * the Bayer threshold pattern sets.
 */
export function ditherTone(level: number, threshold: number): 0 | 1 | 2 {
    const tone = Math.floor(level * 2 + threshold);
    if (tone <= 0) {
        return 0;
    }
    if (tone >= 2) {
        return 2;
    }
    return 1;
}
