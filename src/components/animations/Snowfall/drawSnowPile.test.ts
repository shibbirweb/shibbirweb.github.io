import { describe, expect, it } from 'vitest';
import {
    drawnSnowDepth,
    drawnSurfaceY,
    GROUND_SNOW_OUTLINE,
    LETTER_SNOW_OUTLINE,
    runBaseY,
    runTopY,
    smoothedSnowTopY,
    snowRuns,
    traceSnowRun,
    traceSnowRunTop,
} from '@/components/animations/Snowfall/drawSnowPile';
import {
    createSnowPile,
    type SnowPile,
} from '@/components/animations/Snowfall/snowPile';

function pileWith(surfaceTops: number[], depths: number[]): SnowPile {
    const pile = createSnowPile(Float32Array.from(surfaceTops), 1000);
    pile.depth.set(depths);
    return pile;
}

type PathCall = [name: string, ...values: number[]];

/** A stand-in canvas context that records the path it is given. */
function recordingContext() {
    const calls: PathCall[] = [];
    const record =
        (name: string) =>
        (...values: number[]) => {
            calls.push([name, ...values]);
        };
    const context = {
        moveTo: record('moveTo'),
        lineTo: record('lineTo'),
        quadraticCurveTo: record('quadraticCurveTo'),
        bezierCurveTo: record('bezierCurveTo'),
        closePath: record('closePath'),
    } as unknown as CanvasRenderingContext2D;
    return { context, calls };
}

/** Every x a path visits or bends toward (its points and control points). */
function pathXs(calls: PathCall[]): number[] {
    return calls.flatMap(([, ...values]) =>
        values.filter((_, index) => index % 2 === 0)
    );
}

/** The y each path call ends at (closePath has none). */
function endYs(calls: PathCall[]): number[] {
    return calls
        .filter(([name]) => name !== 'closePath')
        .map(([, ...values]) => values[values.length - 1]);
}

/** How far a traced letter cap bulges past the left end of its run. */
function leftOverhang(pile: SnowPile): number {
    const [run] = snowRuns(pile);
    const { context, calls } = recordingContext();
    traceSnowRun(context, pile, run);
    return run.start - Math.min(...pathXs(calls));
}

describe('snowRuns', () => {
    it('draws a thin dip in the snow as part of the layer around it', () => {
        const pile = pileWith(new Array(6).fill(10), [2, 2, 0.1, 2, 2, 2]);

        expect(snowRuns(pile)).toEqual([{ start: 0, end: 6 }]);
    });

    it('splits at a gap in the ink, and where the ink drops', () => {
        const pile = pileWith(
            [10, 10, -1, 10, 10, 20, 20],
            [2, 2, 0, 2, 2, 2, 2]
        );

        expect(snowRuns(pile)).toEqual([
            { start: 0, end: 2 },
            { start: 3, end: 5 },
            { start: 5, end: 7 },
        ]);
    });

    it('finds none on a bare surface', () => {
        expect(snowRuns(pileWith([10, 10, 10], [0, 0, 0]))).toEqual([]);
    });
});

describe('drawnSnowDepth', () => {
    it('rounds off a lump, nearer neighbours counting more', () => {
        const pile = pileWith(new Array(7).fill(20), [2, 2, 2, 6, 2, 2, 2]);

        // Its own 6 counts 4 times; the 2s either side count 3, 2 and 1.
        expect(drawnSnowDepth(pile, 3)).toBeCloseTo(3);
    });

    it('keeps the edge the blade cuts in the ground snow sharp', () => {
        const pile = pileWith(new Array(5).fill(0), [1, 1, 10, 10, 10]);

        expect(drawnSnowDepth(pile, 2, GROUND_SNOW_OUTLINE)).toBeCloseTo(10);
        expect(drawnSnowDepth(pile, 1, GROUND_SNOW_OUTLINE)).toBeCloseTo(1);
    });

    it('rounds over a step in the snow on a letter', () => {
        const pile = pileWith(new Array(5).fill(20), [1, 1, 10, 10, 10]);

        const depth = drawnSnowDepth(pile, 2, LETTER_SNOW_OUTLINE);

        expect(depth).toBeGreaterThan(1);
        expect(depth).toBeLessThan(10);
    });

    it('does not blend in snow lying past a drop in the ink', () => {
        const pile = pileWith([10, 10, 10, 30, 30, 30], [6, 6, 6, 1, 1, 1]);

        expect(drawnSnowDepth(pile, 2)).toBeCloseTo(6);
    });
});

describe('drawnSurfaceY', () => {
    it('evens out the uneven steps of ink read down a curve', () => {
        const pile = pileWith([20, 21, 23, 24, 26], [0, 0, 0, 0, 0]);

        expect(drawnSurfaceY(pile, 2)).toBeCloseTo(22.8);
    });

    it('does not average across a drop in the ink', () => {
        const pile = pileWith([10, 10, 10, 30, 30], [0, 0, 0, 0, 0]);

        expect(drawnSurfaceY(pile, 2)).toBeCloseTo(10);
    });
});

describe('smoothedSnowTopY', () => {
    it('stands the drawn depth above the drawn ink', () => {
        const pile = pileWith(new Array(5).fill(20), new Array(5).fill(2));

        expect(smoothedSnowTopY(pile, 2)).toBeCloseTo(18);
    });
});

describe('runTopY and runBaseY', () => {
    it('spans the run from the highest snow to just under the lowest ink', () => {
        const pile = pileWith([20, 20, 20], [2, 2, 2]);
        const [run] = snowRuns(pile);

        expect(runTopY(pile, run)).toBeCloseTo(18);
        expect(runBaseY(pile, run)).toBe(21);
    });
});

describe('tracing a run', () => {
    it('outlines ground snow up from the ground, along its top, back along the ground, and closes', () => {
        const pile = pileWith([0, 0, 0, 0], [2, 2, 2, 2]);
        const [run] = snowRuns(pile, GROUND_SNOW_OUTLINE);
        const { context, calls } = recordingContext();

        traceSnowRun(context, pile, run, GROUND_SNOW_OUTLINE);

        expect(calls[0]).toEqual(['moveTo', 0, 1]);
        expect(calls.at(-1)).toEqual(['closePath']);
        expect(calls.some(([name]) => name === 'bezierCurveTo')).toBe(false);
        for (const y of endYs(calls)) {
            expect([-2, 1]).toContain(y);
        }
    });

    it('curls a cap of snow over both sides of a letter, draping just down them', () => {
        const pile = pileWith([-1, 20, 20, 20, 20, -1], [0, 2, 2, 2, 2, 0]);
        const [run] = snowRuns(pile);
        const { context, calls } = recordingContext();

        traceSnowRun(context, pile, run);

        expect(calls.filter(([name]) => name === 'bezierCurveTo')).toHaveLength(
            2
        );
        const xs = pathXs(calls);
        expect(Math.min(...xs)).toBeLessThan(run.start);
        expect(Math.max(...xs)).toBeGreaterThan(run.end);
        // It starts at the foot of its lip, below the base along the ink.
        const [name, , startY] = calls[0];
        expect(name).toBe('moveTo');
        expect(startY).toBeGreaterThan(runBaseY(pile, run));
        expect(calls.at(-1)).toEqual(['closePath']);
    });

    it('bulges further past the edge the deeper the snow, up to a limit', () => {
        const capOf = (depth: number) =>
            pileWith(
                [-1, 20, 20, 20, 20, -1],
                [0, depth, depth, depth, depth, 0]
            );

        // Half the snow's depth, at most 4.5px.
        expect(leftOverhang(capOf(2))).toBeCloseTo(1);
        expect(leftOverhang(capOf(6))).toBeCloseTo(3);
        expect(leftOverhang(capOf(30))).toBeCloseTo(4.5);
    });

    it('does not curl where the snow thins out on ink that carries on', () => {
        const depths = new Array(12).fill(0);
        depths[4] = 3;
        depths[5] = 3;
        depths[6] = 3;
        const pile = pileWith(new Array(12).fill(20), depths);
        const [run] = snowRuns(pile);
        const { context, calls } = recordingContext();

        traceSnowRun(context, pile, run);

        expect(run.start).toBeGreaterThan(0);
        expect(run.end).toBeLessThan(12);
        expect(calls.some(([name]) => name === 'bezierCurveTo')).toBe(false);
        expect(Math.min(...pathXs(calls))).toBeGreaterThanOrEqual(run.start);
    });

    it('traces only the top edge for an outline', () => {
        const pile = pileWith([0, 0, 0, 0], [2, 2, 2, 2]);
        const [run] = snowRuns(pile, GROUND_SNOW_OUTLINE);
        const { context, calls } = recordingContext();

        traceSnowRunTop(context, pile, run, GROUND_SNOW_OUTLINE);

        expect(calls[0]).toEqual(['moveTo', 0.5, -2]);
        expect(calls.at(-1)).toEqual(['lineTo', 3.5, -2]);
        for (const y of endYs(calls)) {
            expect(y).toBeCloseTo(-2);
        }
    });
});
