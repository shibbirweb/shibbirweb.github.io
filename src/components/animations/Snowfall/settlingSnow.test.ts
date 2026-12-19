import { describe, expect, it } from 'vitest';
import {
    minimumMoundHalfWidthPx,
    minimumMoundHeightPx,
} from '@/components/animations/Snowfall/contents';
import {
    landedFlake,
    restedChunk,
    settleFlake,
    settlingOpacity,
    unsettledArea,
    type SettlingFlake,
} from '@/components/animations/Snowfall/settlingSnow';
import {
    createSnowPile,
    pileArea,
} from '@/components/animations/Snowfall/snowPile';

/** A flat surface of ink `width` columns wide, deep enough never to cap. */
function flatPile(width = 200) {
    return createSnowPile(new Float32Array(width).fill(50), 1000);
}

/** Settles a flake in steps of `stepSeconds` until it has wholly merged. */
function settleCompletely(
    flake: SettlingFlake,
    pile: ReturnType<typeof flatPile>,
    stepSeconds = 1 / 60
): number {
    let current: SettlingFlake | null = flake;
    let steps = 0;
    while (current) {
        current = settleFlake(current, pile, stepSeconds);
        steps++;
    }
    return steps;
}

function relativeError(actual: number, expected: number): number {
    return Math.abs(actual - expected) / expected;
}

describe('landedFlake', () => {
    it('lands unsettled, taking between 1.5 and 2.5 seconds to merge', () => {
        const quick = landedFlake(0, 20, 2, 0.8, 0);
        const slow = landedFlake(0, 20, 2, 0.8, 1);

        expect(quick.settled).toBe(0);
        expect(quick.kind).toBe('flake');
        expect(quick.mergeSeconds).toBeCloseTo(1.5);
        expect(slow.mergeSeconds).toBeCloseTo(2.5);
    });

    it('leaves a wider mound on the ground than on a letter', () => {
        const onLetter = landedFlake(3, 20, 2, 1, 0.5);
        const onGround = landedFlake(null, 20, 2, 1, 0.5);

        expect(onGround.surfaceId).toBeNull();
        expect(onGround.moundHalfWidth).toBeGreaterThan(
            onLetter.moundHalfWidth
        );
    });

    it('never leaves a mound smaller than the minimum', () => {
        const tiny = landedFlake(0, 20, 0.01, 1, 0.5);

        expect(tiny.moundHalfWidth).toBe(minimumMoundHalfWidthPx);
        expect(tiny.moundPeak).toBe(minimumMoundHeightPx);
    });
});

describe('settleFlake', () => {
    it('lays its snow down gradually, not all at once', () => {
        const pile = flatPile();
        const flake = landedFlake(0, 100, 2, 1, 0);

        const halfway = settleFlake(flake, pile, flake.mergeSeconds / 2);

        expect(halfway).not.toBeNull();
        expect(halfway?.settled).toBeCloseTo(0.5);
        expect(
            relativeError(pileArea(pile), unsettledArea(flake) / 2)
        ).toBeLessThan(0.05);
    });

    it('merges completely within its merge time, then is gone', () => {
        const pile = flatPile();
        const flake = landedFlake(0, 100, 2, 1, 0);

        const steps = settleCompletely(flake, pile);

        expect(steps).toBeLessThanOrEqual(
            Math.ceil(flake.mergeSeconds * 60) + 1
        );
    });

    it('lays down exactly the snow it carried, so none is made or lost', () => {
        const pile = flatPile();
        const flake = landedFlake(0, 100, 2, 1, 0.5);
        const carried = unsettledArea(flake);

        settleCompletely(flake, pile);

        expect(relativeError(pileArea(pile), carried)).toBeLessThan(0.02);
    });

    it('raises the snow under it, highest at its centre', () => {
        const pile = flatPile();
        settleCompletely(landedFlake(0, 100.5, 2, 1, 0), pile);

        expect(pile.depth[100]).toBeGreaterThan(pile.depth[97]);
        expect(pile.depth[100]).toBeGreaterThan(pile.depth[103]);
        expect(pile.depth[20]).toBe(0);
    });
});

describe('settlingOpacity', () => {
    it('fades from fully visible when it lands to gone once merged', () => {
        const flake = landedFlake(0, 20, 2, 0.8, 0);

        expect(settlingOpacity(flake)).toBeCloseTo(0.8);
        expect(settlingOpacity({ ...flake, settled: 0.5 })).toBeLessThan(0.8);
        expect(settlingOpacity({ ...flake, settled: 0.5 })).toBeGreaterThan(
            settlingOpacity({ ...flake, settled: 0.9 })
        );
        expect(settlingOpacity({ ...flake, settled: 1 })).toBeCloseTo(0);
    });
});

describe('restedChunk', () => {
    it('carries exactly the snow it rolled in with', () => {
        const chunk = restedChunk(null, 50, 40, 3);

        expect(chunk.kind).toBe('chunk');
        expect(unsettledArea(chunk)).toBeCloseTo(40);
    });

    it('lays that snow down when it settles in', () => {
        const pile = flatPile();
        settleCompletely(restedChunk(0, 100, 40, 3), pile);

        expect(relativeError(pileArea(pile), 40)).toBeLessThan(0.02);
    });

    it('settles in faster than a falling flake merges', () => {
        const chunk = restedChunk(0, 100, 40, 3);
        const flake = landedFlake(0, 100, 2, 1, 0);

        expect(chunk.mergeSeconds).toBeLessThan(flake.mergeSeconds);
    });
});
