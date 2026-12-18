import { ACTIVITY_LEVEL_COUNT } from '@/components/layout/Footer/SignatureDither/githubActivity';

// How far, as a share of one day's width, each side of a border between two
// days blends into its neighbour, so a busy day fades into a quiet one through
// the dither instead of stopping at a hard vertical line. The middle of every
// day keeps its level.
export const DAY_EDGE_SOFTNESS = 0.3;
// Relative chance of each level in the decorative fallback calendar, weighted
// towards quiet days like a real one, and its fixed seed.
export const DECORATIVE_LEVEL_WEIGHTS: readonly number[] = [
    0.28, 0.3, 0.2, 0.13, 0.09,
];
export const DECORATIVE_SEED = 0x5f3759df;

// Small deterministic PRNG (mulberry32): same seed, same sequence, everywhere.
function createRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Maps a random number in [0, 1) to a level using DECORATIVE_LEVEL_WEIGHTS.
 */
export function pickDecorativeLevel(randomValue: number): number {
    const totalWeight = DECORATIVE_LEVEL_WEIGHTS.reduce(
        (sum, weight) => sum + weight,
        0
    );
    let threshold = randomValue * totalWeight;
    for (let level = 0; level < DECORATIVE_LEVEL_WEIGHTS.length; level++) {
        threshold -= DECORATIVE_LEVEL_WEIGHTS[level];
        if (threshold < 0) {
            return level;
        }
    }
    return DECORATIVE_LEVEL_WEIGHTS.length - 1;
}

function smoothstep(edgeStart: number, edgeEnd: number, value: number) {
    const progress = Math.min(
        Math.max((value - edgeStart) / (edgeEnd - edgeStart), 0),
        1
    );
    return progress * progress * (3 - 2 * progress);
}

/**
 * Spreads `dayLevels` (GitHub levels 0..4, oldest first) across `columns`
 * dither columns as activity from 0 (an empty day) to 1 (the busiest), so
 * reading the name from left to right reads the days from oldest to today. The
 * days split the width into equal bands, easing into each other near every
 * border (DAY_EDGE_SOFTNESS).
 */
export function columnActivity(
    columns: number,
    dayLevels: readonly number[]
): Float32Array {
    const activity = new Float32Array(columns);
    if (columns === 0 || dayLevels.length === 0) {
        return activity;
    }
    const lastDay = dayLevels.length - 1;
    const topLevel = ACTIVITY_LEVEL_COUNT - 1;
    const levelOfDay = (day: number) =>
        (dayLevels[Math.min(Math.max(day, 0), lastDay)] ?? 0) / topLevel;

    for (let column = 0; column < columns; column++) {
        // Where the column sits, in days, measured so each day's centre is a
        // whole number: 0.5 is the border between day 0 and day 1.
        const position = ((column + 0.5) / columns) * dayLevels.length - 0.5;
        const earlierDay = Math.floor(position);
        const blend = smoothstep(
            0.5 - DAY_EDGE_SOFTNESS,
            0.5 + DAY_EDGE_SOFTNESS,
            position - earlierDay
        );
        const earlierLevel = levelOfDay(earlierDay);
        activity[column] =
            earlierLevel + (levelOfDay(earlierDay + 1) - earlierLevel) * blend;
    }
    return activity;
}

/**
 * Seeded decorative day levels, shown until the real calendar arrives (or
 * instead of it, when the proxy cannot be reached), so the fallback looks the
 * same on every visit.
 */
export function decorativeDayLevels(
    dayCount: number,
    seed = DECORATIVE_SEED
): number[] {
    const random = createRandom(seed);
    return Array.from({ length: dayCount }, () =>
        pickDecorativeLevel(random())
    );
}
