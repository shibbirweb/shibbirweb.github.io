import { describe, expect, it } from 'vitest';
import {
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
        closePath: record('closePath'),
    } as unknown as CanvasRenderingContext2D;
    return { context, calls };
}

describe('snowRuns', () => {
    it('finds the unbroken runs of snow worth drawing', () => {
        const pile = pileWith(
            [10, 10, 10, 10, -1, 10, 10, 10],
            [1, 1, 0.1, 1, 1, 2, 2, 2]
        );

        expect(snowRuns(pile)).toEqual([
            { start: 0, end: 2 },
            { start: 3, end: 4 },
            { start: 5, end: 8 },
        ]);
    });

    it('finds none on a bare surface', () => {
        expect(snowRuns(pileWith([10, 10, 10], [0, 0, 0]))).toEqual([]);
    });
});

describe('smoothedSnowTopY', () => {
    it('rounds off a small lump', () => {
        const pile = pileWith(new Array(5).fill(20), [2, 2, 4, 2, 2]);
        const [run] = snowRuns(pile);

        const top = smoothedSnowTopY(pile, run, 2);

        expect(top).toBeGreaterThan(20 - 4);
        expect(top).toBeCloseTo(20 - 12 / 5);
    });

    it('keeps a real edge sharp', () => {
        // Snow pressed against a blade: a wall 9px higher than its neighbour.
        const pile = pileWith(new Array(5).fill(20), [1, 1, 10, 10, 10]);
        const [run] = snowRuns(pile);

        expect(smoothedSnowTopY(pile, run, 2)).toBeCloseTo(10);
        expect(smoothedSnowTopY(pile, run, 1)).toBeCloseTo(19);
    });

    it('does not smooth across the end of a run', () => {
        const pile = pileWith(new Array(6).fill(20), [2, 2, 2, 0, 3, 3]);
        const [firstRun] = snowRuns(pile);

        expect(smoothedSnowTopY(pile, firstRun, 2)).toBeCloseTo(18);
    });
});

describe('runTopY and runBaseY', () => {
    it('spans the run from the highest snow to just under the lowest ink', () => {
        const pile = pileWith([20, 22, 24], [2, 3, 1]);
        const [run] = snowRuns(pile);

        expect(runTopY(pile, run, 0)).toBeCloseTo(18);
        expect(runBaseY(pile, run)).toBe(25);
    });
});

describe('tracing a run', () => {
    const pile = pileWith([20, 20, 20, 20], [2, 2, 2, 2]);
    const [run] = snowRuns(pile);

    it('outlines the snow top, then back along the ink, and closes', () => {
        const { context, calls } = recordingContext();

        traceSnowRun(context, pile, run);

        expect(calls[0]).toEqual(['moveTo', 0, 21]);
        expect(calls.at(-1)).toEqual(['closePath']);
        const topPoints = calls.filter(
            ([name, , y]) => name === 'lineTo' && y === 18
        );
        expect(topPoints).toHaveLength(3);
        const basePoints = calls.filter(
            ([name, , y]) => name === 'lineTo' && y === 21
        );
        expect(basePoints).toHaveLength(4);
    });

    it('traces only the top edge for an outline', () => {
        const { context, calls } = recordingContext();

        traceSnowRunTop(context, pile, run);

        expect(calls).toEqual([
            ['moveTo', 0, 18],
            ['lineTo', 1.5, 18],
            ['lineTo', 2.5, 18],
            ['lineTo', 3.5, 18],
        ]);
    });
});
