import {
    groundMoundHeightRatio,
    groundMoundSpreadRatio,
    landedMoundHeightRatio,
    landedMoundSpreadRatio,
    minimumMoundHalfWidthPx,
    minimumMoundHeightPx,
} from '@/components/animations/Snowfall/contents';
import {
    depositSnow,
    type SnowPile,
} from '@/components/animations/Snowfall/snowPile';

/** How long a falling flake takes to settle into the snow it lands on (seconds). */
const FLAKE_MERGE_SECONDS = { least: 1.5, most: 2.5 };
/** How long a chunk that has rolled to a stop takes to settle in (seconds). */
const CHUNK_MERGE_SECONDS = 0.8;

/**
 * A flake (or chunk) that has come down on snow and is settling into it: it
 * rests on top, still visible as itself, and over `mergeSeconds` sinks into
 * the layer, the snow under it rising by its share as it goes. Its `x` is in
 * its surface's own coordinates: a letter's box for a letter
 * (`surfaceId`), the page for the ground (`surfaceId` null).
 */
export interface SettlingFlake {
    /** A falling flake, or a chunk of snow that rolled to a stop. */
    kind: 'flake' | 'chunk';
    surfaceId: number | null;
    x: number;
    radius: number;
    opacity: number;
    /** The mound it leaves once fully settled: half-width and peak height (CSS px). */
    moundHalfWidth: number;
    moundPeak: number;
    /** How far it has settled, 0 (just landed) to 1 (part of the layer). */
    settled: number;
    mergeSeconds: number;
}

/**
 * Settles a flake by `elapsedSeconds` into `pile`: lays down that step's share
 * of its mound, so the layer under it rises smoothly rather than all at once.
 * Returns the flake as it now is, or null once it has wholly merged.
 */
export function settleFlake(
    flake: SettlingFlake,
    pile: SnowPile,
    elapsedSeconds: number
): SettlingFlake | null {
    const share = Math.min(
        1 - flake.settled,
        elapsedSeconds / flake.mergeSeconds
    );
    if (share > 0) {
        depositSnow(
            pile,
            flake.x,
            flake.moundHalfWidth,
            flake.moundPeak * share
        );
    }
    const settled = flake.settled + share;
    return settled >= 1 ? null : { ...flake, settled };
}

/**
 * How visible a settling flake still is: fully when it lands, fading as it
 * sinks into the layer (quickly at the end, as its last edges blur away).
 */
export function settlingOpacity(flake: SettlingFlake): number {
    return flake.opacity * (1 - flake.settled ** 1.5);
}

/** The snow a settling flake has yet to lay down (CSS px squared). */
export function unsettledArea(flake: SettlingFlake): number {
    return (
        (4 / 3) * flake.moundHalfWidth * flake.moundPeak * (1 - flake.settled)
    );
}

/**
 * A falling flake of `radius` that has just come down on a letter
 * (`surfaceId`) or the ground (`surfaceId` null) at `x`. It will leave the
 * mound a landing flake leaves there (generous, so snow builds up in minutes),
 * over a second or two. `random` (0 to 1) varies how long it takes.
 */
export function landedFlake(
    surfaceId: number | null,
    x: number,
    radius: number,
    opacity: number,
    random: number
): SettlingFlake {
    const isGround = surfaceId === null;
    const spread = isGround ? groundMoundSpreadRatio : landedMoundSpreadRatio;
    const height = isGround ? groundMoundHeightRatio : landedMoundHeightRatio;
    return {
        kind: 'flake',
        surfaceId,
        x,
        radius,
        opacity,
        moundHalfWidth: Math.max(minimumMoundHalfWidthPx, radius * spread),
        moundPeak: Math.max(minimumMoundHeightPx, radius * height),
        settled: 0,
        mergeSeconds:
            FLAKE_MERGE_SECONDS.least +
            random * (FLAKE_MERGE_SECONDS.most - FLAKE_MERGE_SECONDS.least),
    };
}

/**
 * A chunk of `area` (CSS px squared) and `radius` that has come to rest on a
 * letter (`surfaceId`) or rolled to a stop on the ground (`surfaceId` null) at
 * `x`. It settles in holding exactly its own snow, so snow moved about is
 * never made or lost.
 */
export function restedChunk(
    surfaceId: number | null,
    x: number,
    area: number,
    radius: number
): SettlingFlake {
    const halfWidth = Math.max(minimumMoundHalfWidthPx, radius * 3);
    return {
        kind: 'chunk',
        surfaceId,
        x,
        radius,
        opacity: 1,
        moundHalfWidth: halfWidth,
        // A mound of peak height h over half-width w holds (4/3) * w * h.
        moundPeak: (3 * area) / (4 * halfWidth),
        settled: 0,
        mergeSeconds: CHUNK_MERGE_SECONDS,
    };
}
