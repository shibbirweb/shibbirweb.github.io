import type { SnowPile } from '@/components/animations/Snowfall/snowPile';

/** Thinner than this (CSS px), a column's snow is not drawn. */
const MINIMUM_DRAWN_DEPTH = 0.4;
/** The pile's base tucks this far into the ink, so no seam shows between them. */
const BASE_OVERLAP = 1;
/**
 * Columns either side averaged into the drawn depth, to round off the top. A
 * letter's cap keeps its lumps; a wide drift on the ground is drawn smoother.
 */
export const LETTER_SMOOTHING_REACH = 2;

/**
 * Neighbours whose snow is more than this much deeper or shallower (CSS px)
 * are left out of the smoothing, so a real edge (snow pressed against a
 * shovel's blade, the rim of a cap) stays sharp while small lumps round off.
 */
const EDGE_TOLERANCE_PX = 3;

export interface SnowRun {
    start: number;
    /** One past the last column. */
    end: number;
}

/** The unbroken runs of columns with enough snow to draw. */
export function snowRuns(pile: SnowPile): SnowRun[] {
    const { surface, depth } = pile;
    const isSnowy = (column: number) =>
        surface[column] >= 0 && depth[column] > MINIMUM_DRAWN_DEPTH;
    const runs: SnowRun[] = [];
    let column = 0;
    while (column < surface.length) {
        if (!isSnowy(column)) {
            column++;
            continue;
        }
        const start = column;
        while (column < surface.length && isSnowy(column)) {
            column++;
        }
        runs.push({ start, end: column });
    }
    return runs;
}

/**
 * The drawn height of the snow top in a column: its depth averaged with its
 * neighbours' in the same run, so single-column spikes round off, leaving out
 * any neighbour across a real edge.
 */
export function smoothedSnowTopY(
    pile: SnowPile,
    run: SnowRun,
    column: number,
    smoothingReach = LETTER_SMOOTHING_REACH
): number {
    const first = Math.max(run.start, column - smoothingReach);
    const last = Math.min(run.end - 1, column + smoothingReach);
    const ownDepth = pile.depth[column];
    let total = 0;
    let count = 0;
    for (let index = first; index <= last; index++) {
        if (Math.abs(pile.depth[index] - ownDepth) <= EDGE_TOLERANCE_PX) {
            total += pile.depth[index];
            count++;
        }
    }
    return pile.surface[column] - total / count;
}

/** The lowest point of a run's base, in the surface's coordinates. */
export function runBaseY(pile: SnowPile, run: SnowRun): number {
    let lowest = 0;
    for (let column = run.start; column < run.end; column++) {
        lowest = Math.max(lowest, pile.surface[column]);
    }
    return lowest + BASE_OVERLAP;
}

/** The highest point of a run's snow top, in the surface's coordinates. */
export function runTopY(
    pile: SnowPile,
    run: SnowRun,
    smoothingReach = LETTER_SMOOTHING_REACH
): number {
    let highest = Infinity;
    for (let column = run.start; column < run.end; column++) {
        highest = Math.min(
            highest,
            smoothedSnowTopY(pile, run, column, smoothingReach)
        );
    }
    return highest;
}

/**
 * Adds the outline of one run of snow to the context's current path, in the
 * surface's own coordinates: up from the ink with a rounded shoulder, along the
 * top of the snow, down the far shoulder, then back along the ink it rests on.
 */
export function traceSnowRun(
    context: CanvasRenderingContext2D,
    pile: SnowPile,
    run: SnowRun,
    smoothingReach = LETTER_SMOOTHING_REACH
): void {
    const { surface } = pile;
    const last = run.end - 1;
    const firstTop = smoothedSnowTopY(pile, run, run.start, smoothingReach);
    const lastTop = smoothedSnowTopY(pile, run, last, smoothingReach);

    context.moveTo(run.start, surface[run.start] + BASE_OVERLAP);
    context.quadraticCurveTo(run.start, firstTop, run.start + 0.5, firstTop);
    for (let column = run.start + 1; column < run.end; column++) {
        context.lineTo(
            column + 0.5,
            smoothedSnowTopY(pile, run, column, smoothingReach)
        );
    }
    context.quadraticCurveTo(
        run.end,
        lastTop,
        run.end,
        surface[last] + BASE_OVERLAP
    );
    for (let column = last; column >= run.start; column--) {
        context.lineTo(column + 0.5, surface[column] + BASE_OVERLAP);
    }
    context.closePath();
}

/**
 * Adds only the top edge of one run of snow to the context's current path (in
 * the surface's own coordinates), smoothed as `traceSnowRun` draws it: for an
 * outline along the snow's surface, without one along its base.
 */
export function traceSnowRunTop(
    context: CanvasRenderingContext2D,
    pile: SnowPile,
    run: SnowRun,
    smoothingReach = LETTER_SMOOTHING_REACH
): void {
    context.moveTo(
        run.start,
        smoothedSnowTopY(pile, run, run.start, smoothingReach)
    );
    for (let column = run.start + 1; column < run.end; column++) {
        context.lineTo(
            column + 0.5,
            smoothedSnowTopY(pile, run, column, smoothingReach)
        );
    }
}
