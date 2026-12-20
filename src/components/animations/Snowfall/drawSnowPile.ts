import type { SnowPile } from '@/components/animations/Snowfall/snowPile';

/** Thinner than this (CSS px), a column's snow is not drawn. */
const MINIMUM_DRAWN_DEPTH = 0.4;
/** The pile's base tucks this far into the ink, so no seam shows between them. */
const BASE_OVERLAP = 1;
/**
 * How a pile's outline is drawn. `smoothingReach` is how many columns either
 * side are blended into each column's drawn depth (nearer ones counting more),
 * to round off lumps. Neighbours more than `edgeTolerancePx` deeper or
 * shallower are left out, so a real edge (snow pressed against a shovel's
 * blade) stays sharp. `curlsOverEdges` rounds the snow over wherever it meets
 * a drop (the side of a letter), as a cap of snow does, bulging a little past
 * the edge and draping just over it, instead of ending in a cut-off wall.
 */
export interface SnowOutline {
    smoothingReach: number;
    edgeTolerancePx: number;
    curlsOverEdges: boolean;
}

/**
 * The snow on a letter: well rounded, with no hard edges inside a cap (only
 * the wind and the letter shape it), curling over the letter's sides.
 */
export const LETTER_SNOW_OUTLINE: SnowOutline = {
    smoothingReach: 3,
    edgeTolerancePx: Infinity,
    curlsOverEdges: true,
};

/**
 * The snow on the ground: wide, smooth drifts, keeping the sharp face of
 * snow the cleaner's blade has cut.
 */
export const GROUND_SNOW_OUTLINE: SnowOutline = {
    smoothingReach: 6,
    edgeTolerancePx: 3,
    curlsOverEdges: false,
};

/**
 * A curling rim bulges past the edge by this share of the snow's depth there,
 * up to `LIP_MOST_OVERHANG_PX`, and drapes down over the edge by this share
 * of it, up to `LIP_MOST_DRAPE_PX`: a cap of sticky snow that curls well
 * over the edge, as on a fence post, rather than stopping at it.
 */
const LIP_OVERHANG_RATIO = 0.5;
const LIP_MOST_OVERHANG_PX = 4.5;
const LIP_DRAPE_RATIO = 0.55;
const LIP_MOST_DRAPE_PX = 4;
/** Ink this much lower (CSS px) beside a run's end is a drop its snow curls over. */
const DROP_PX = 3;
/** Columns either side averaged into the ink's top the snow is drawn on. */
const SURFACE_SMOOTHING_REACH = 2;

export interface SnowRun {
    start: number;
    /** One past the last column. */
    end: number;
}

/**
 * Whether a column's ink carries on into its neighbour's without a drop, so
 * the snow on them is one piece (and the ground, which has no drops, is).
 */
function joins(pile: SnowPile, column: number, neighbour: number): boolean {
    if (neighbour < 0 || neighbour >= pile.surface.length) {
        return false;
    }
    if (pile.surface[neighbour] < 0) {
        return false;
    }
    return Math.abs(pile.surface[neighbour] - pile.surface[column]) <= DROP_PX;
}

/**
 * The drawn depth of the snow in a column: its depth blended with its
 * neighbours' along the same unbroken stretch of ink (nearer ones counting
 * more), so lumps, single-column spikes and the speckle of thin snow on a
 * slope round off into one smooth layer, leaving out any neighbour across a
 * real edge.
 */
export function drawnSnowDepth(
    pile: SnowPile,
    column: number,
    outline: SnowOutline = LETTER_SNOW_OUTLINE
): number {
    const { smoothingReach, edgeTolerancePx } = outline;
    const ownDepth = pile.depth[column];
    const fullWeight = smoothingReach + 1;
    let total = ownDepth * fullWeight;
    let weights = fullWeight;
    for (const side of [-1, 1] as const) {
        let previous = column;
        for (let distance = 1; distance <= smoothingReach; distance++) {
            const index = column + side * distance;
            if (!joins(pile, previous, index)) {
                break;
            }
            previous = index;
            if (Math.abs(pile.depth[index] - ownDepth) > edgeTolerancePx) {
                continue;
            }
            const weight = fullWeight - distance;
            total += pile.depth[index] * weight;
            weights += weight;
        }
    }
    return total / weights;
}

/** The unbroken runs of columns with enough snow to draw. */
export function snowRuns(
    pile: SnowPile,
    outline: SnowOutline = LETTER_SNOW_OUTLINE
): SnowRun[] {
    const { surface } = pile;
    const isSnowy = (column: number) =>
        surface[column] >= 0 &&
        drawnSnowDepth(pile, column, outline) > MINIMUM_DRAWN_DEPTH;
    const runs: SnowRun[] = [];
    let column = 0;
    while (column < surface.length) {
        if (!isSnowy(column)) {
            column++;
            continue;
        }
        const start = column;
        column++;
        while (
            column < surface.length &&
            isSnowy(column) &&
            joins(pile, column - 1, column)
        ) {
            column++;
        }
        runs.push({ start, end: column });
    }
    return runs;
}

/**
 * The ink's top in a column as the snow is drawn on it: averaged with the
 * columns either side along the same stretch of ink. The ink's top is read
 * pixel by pixel, so down a steep curve it steps unevenly from one column to
 * the next; snow drawn on those steps shows them as a row of teeth.
 */
export function drawnSurfaceY(pile: SnowPile, column: number): number {
    let total = pile.surface[column];
    let count = 1;
    for (const side of [-1, 1] as const) {
        let previous = column;
        for (
            let distance = 1;
            distance <= SURFACE_SMOOTHING_REACH;
            distance++
        ) {
            const index = column + side * distance;
            if (!joins(pile, previous, index)) {
                break;
            }
            previous = index;
            total += pile.surface[index];
            count++;
        }
    }
    return total / count;
}

/** The drawn height of the snow top in a column (see `drawnSnowDepth`). */
export function smoothedSnowTopY(
    pile: SnowPile,
    column: number,
    outline: SnowOutline = LETTER_SNOW_OUTLINE
): number {
    return drawnSurfaceY(pile, column) - drawnSnowDepth(pile, column, outline);
}

/**
 * Whether the snow at a run's end (`column`) meets a drop on its `side` (-1
 * left, 1 right): the letter's side, or a step down to ink far below.
 */
function endsAtDrop(pile: SnowPile, column: number, side: -1 | 1): boolean {
    const beside = column + side;
    if (beside < 0 || beside >= pile.surface.length) {
        return true;
    }
    if (pile.surface[beside] < 0) {
        return true;
    }
    return pile.surface[beside] - pile.surface[column] > DROP_PX;
}

/** How far a curling rim of snow `depth` deep bulges out, and drapes down. */
function lipOf(depth: number): { overhang: number; drape: number } {
    return {
        overhang: Math.min(LIP_MOST_OVERHANG_PX, depth * LIP_OVERHANG_RATIO),
        drape: Math.min(LIP_MOST_DRAPE_PX, depth * LIP_DRAPE_RATIO),
    };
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
    outline: SnowOutline = LETTER_SNOW_OUTLINE
): number {
    let highest = Infinity;
    for (let column = run.start; column < run.end; column++) {
        highest = Math.min(highest, smoothedSnowTopY(pile, column, outline));
    }
    return highest;
}

/**
 * Adds a smooth curve through `pointCount` points (the context must already
 * be at the first): each point is a control point, and the curve passes
 * through the midpoints between them, so it rounds rather than steps.
 */
function curveThrough(
    context: CanvasRenderingContext2D,
    pointCount: number,
    pointAt: (index: number) => [number, number]
): void {
    let [previousX, previousY] = pointAt(0);
    for (let index = 1; index < pointCount; index++) {
        const [x, y] = pointAt(index);
        context.quadraticCurveTo(
            previousX,
            previousY,
            (previousX + x) / 2,
            (previousY + y) / 2
        );
        previousX = x;
        previousY = y;
    }
    context.lineTo(previousX, previousY);
}

/** Adds a smooth curve along the drawn snow top, from the run's first column to its last. */
function curveAlongTop(
    context: CanvasRenderingContext2D,
    pile: SnowPile,
    run: SnowRun,
    outline: SnowOutline
): void {
    curveThrough(context, run.end - run.start, (index) => {
        const column = run.start + index;
        return [column + 0.5, smoothedSnowTopY(pile, column, outline)];
    });
}

/**
 * The y the snow's base is drawn along in a column: tucked just under the
 * ink's (smoothed) top, so no seam shows between them.
 */
function baseY(pile: SnowPile, column: number): number {
    return drawnSurfaceY(pile, column) + BASE_OVERLAP;
}

/**
 * Adds the outline of one run of snow to the context's current path, in the
 * surface's own coordinates: up from the ink, along the top of the snow, down
 * the far side, then back along the ink it rests on. Where the run meets a
 * drop and the outline curls over edges, its rim rounds over the edge as a
 * soft lip, bulging a little past it and draping just down it; elsewhere it
 * rises from the ink in a rounded shoulder.
 */
export function traceSnowRun(
    context: CanvasRenderingContext2D,
    pile: SnowPile,
    run: SnowRun,
    outline: SnowOutline = LETTER_SNOW_OUTLINE
): void {
    const last = run.end - 1;
    const firstTop = smoothedSnowTopY(pile, run.start, outline);
    const lastTop = smoothedSnowTopY(pile, last, outline);
    const firstBase = baseY(pile, run.start);
    const lastBase = baseY(pile, last);
    const curlsLeft = outline.curlsOverEdges && endsAtDrop(pile, run.start, -1);
    const curlsRight = outline.curlsOverEdges && endsAtDrop(pile, last, 1);

    if (curlsLeft) {
        const { overhang, drape } = lipOf(
            drawnSnowDepth(pile, run.start, outline)
        );
        const lipBottom = firstBase + drape;
        context.moveTo(run.start + 0.5, lipBottom);
        context.bezierCurveTo(
            run.start - overhang,
            lipBottom,
            run.start - overhang,
            firstTop,
            run.start + 0.5,
            firstTop
        );
    } else {
        context.moveTo(run.start, firstBase);
        context.quadraticCurveTo(
            run.start,
            firstTop,
            run.start + 0.5,
            firstTop
        );
    }
    curveAlongTop(context, pile, run, outline);
    if (curlsRight) {
        const { overhang, drape } = lipOf(drawnSnowDepth(pile, last, outline));
        const lipBottom = lastBase + drape;
        context.bezierCurveTo(
            run.end + overhang,
            lastTop,
            run.end + overhang,
            lipBottom,
            last + 0.5,
            lipBottom
        );
    } else {
        context.quadraticCurveTo(run.end, lastTop, run.end, lastBase);
    }
    curveThrough(context, run.end - run.start, (index) => {
        const column = last - index;
        return [column + 0.5, baseY(pile, column)];
    });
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
    outline: SnowOutline = LETTER_SNOW_OUTLINE
): void {
    context.moveTo(run.start + 0.5, smoothedSnowTopY(pile, run.start, outline));
    curveAlongTop(context, pile, run, outline);
}
