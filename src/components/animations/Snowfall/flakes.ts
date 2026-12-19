import {
    areaPerFlake,
    breezeSpeed,
    maximumFallSpeed,
    maximumFlakeCount,
    maximumFlakeRadius,
    minimumFallSpeed,
    minimumFlakeCount,
    minimumFlakeRadius,
    snowAirMarginPx,
} from '@/components/animations/Snowfall/contents';

/**
 * A falling flake. Its position is in page coordinates (CSS px from the top
 * left of the document), not screen ones: the snow falls through the page's
 * own air, so scrolling moves it with the page, and it reaches a part of the
 * page only by falling there.
 */
export interface Snowflake {
    /**
     * How near the flake is, 0 (far) to 1 (near). Near flakes are bigger,
     * brighter, softer at the edge and fall faster, as real snow does past
     * the eye.
     */
    nearness: number;
    /** Horizontal centre of the sway, in CSS px. */
    driftX: number;
    y: number;
    radius: number;
    /** CSS px per second. */
    fallSpeed: number;
    /** How far the flake sways either side of `driftX`, in CSS px. */
    swayAmplitude: number;
    /** Radians per second. */
    swayFrequency: number;
    swayPhase: number;
    opacity: number;
}

/**
 * The column of air the snow falls through, in page coordinates: as wide as
 * the page, from the sky just above its top down to `groundY`, just below its
 * end. A flake that reaches the ground starts again `columnHeight` higher, at
 * the top of the sky, so the fall never runs out and stays even.
 */
export interface SnowColumn {
    width: number;
    groundY: number;
    columnHeight: number;
}

/** A number generator returning values in [0, 1), like `Math.random`. */
export type RandomSource = () => number;

export function snowColumnFor(width: number, pageHeight: number): SnowColumn {
    return {
        width,
        groundY: pageHeight + snowAirMarginPx,
        columnHeight: pageHeight + 2 * snowAirMarginPx,
    };
}

/** How many flakes fill the column at an even fall, within the count bounds. */
export function flakeCountForColumn(column: SnowColumn): number {
    const byArea = Math.round(
        (column.width * column.columnHeight) / areaPerFlake
    );
    return Math.min(maximumFlakeCount, Math.max(minimumFlakeCount, byArea));
}

function between(random: RandomSource, low: number, high: number): number {
    return low + random() * (high - low);
}

/** A new flake at height `y` (page coordinates), somewhere across the width. */
export function createFlake(
    width: number,
    y: number,
    random: RandomSource
): Snowflake {
    // Squaring biases towards far flakes: many small ones, a few big near ones.
    const nearness = random() * random();
    const radius =
        minimumFlakeRadius +
        nearness * (maximumFlakeRadius - minimumFlakeRadius);

    return {
        nearness,
        driftX: random() * width,
        y,
        radius,
        fallSpeed:
            (minimumFallSpeed +
                nearness * (maximumFallSpeed - minimumFallSpeed)) *
            between(random, 0.85, 1.15),
        swayAmplitude: between(random, 4, 10) + nearness * 14,
        swayFrequency: between(random, 0.4, 1.2),
        swayPhase: random() * Math.PI * 2,
        opacity: Math.min(1, 0.35 + nearness * 0.6 + random() * 0.1),
    };
}

/**
 * Where a flake of the first fall starts: somewhere in the sky above the top
 * of the page, stacked a whole column high, so when the snow begins nothing is
 * on screen yet. The nearest flakes start just above the page's top edge, so
 * the first ones drift in from the top right away and the rest keep coming,
 * filling the page from the top down as they fall.
 */
export function firstFallY(
    column: SnowColumn,
    radius: number,
    random: RandomSource
): number {
    return -radius - random() * column.columnHeight;
}

/**
 * Where a flake added later (the page grew longer) starts: in the sky just
 * above the page, spread over `spreadHeight`, so the extra snow drifts in from
 * the top like the rest.
 */
export function skyFlakeY(spreadHeight: number, random: RandomSource): number {
    return -snowAirMarginPx - random() * spreadHeight;
}

/** Where the flake is drawn horizontally right now. */
export function flakeX(flake: Snowflake): number {
    return flake.driftX + Math.sin(flake.swayPhase) * flake.swayAmplitude;
}

/**
 * Moves a flake on by `elapsedSeconds`. Once it has fallen past the ground
 * below the page it is replaced by a new flake the column's height above, at
 * the top of the sky; drifting off a side wraps it round. `airLiftY` is the
 * stirred air's vertical speed (CSS px per second, from scrolling): it carries
 * light, far flakes more than heavy, near ones, and sets them swirling a
 * little.
 */
export function advanceFlake(
    flake: Snowflake,
    elapsedSeconds: number,
    column: SnowColumn,
    random: RandomSource,
    airLiftY = 0
): Snowflake {
    if (flake.y - flake.radius > column.groundY) {
        const overshoot =
            (flake.y - flake.radius - column.groundY) % column.columnHeight;
        return createFlake(
            column.width,
            column.groundY - column.columnHeight + overshoot,
            random
        );
    }

    const margin = flake.swayAmplitude + flake.radius;
    const airShare = 1 - 0.6 * flake.nearness;
    const swirl =
        Math.abs(airLiftY) * 0.4 * Math.sin(flake.swayPhase * 1.3) * airShare;
    let driftX = flake.driftX + (breezeSpeed + swirl) * elapsedSeconds;
    if (driftX > column.width + margin) {
        driftX = -margin;
    }

    return {
        ...flake,
        driftX,
        // A flake rocks as it sways, slowing and quickening a little.
        y:
            flake.y +
            flake.fallSpeed *
                (1 + 0.25 * Math.sin(flake.swayPhase * 2)) *
                elapsedSeconds +
            airLiftY * airShare * elapsedSeconds,
        swayPhase: flake.swayPhase + flake.swayFrequency * elapsedSeconds,
    };
}
