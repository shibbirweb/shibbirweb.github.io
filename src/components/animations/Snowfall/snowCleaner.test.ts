import { describe, expect, it } from 'vitest';
import {
    cleanerBladeHeightMetres,
    cleanerCallAverageDepthPx,
    cleanerCallVisibleDepthPx,
    cleanerCallWatchMs,
    cleanerFigureHeightMetres,
    cleanerHeightRatio,
    cleanerStrokeSurge,
    cleanerWalkCycleMetres,
    maximumCleanerHeightPx,
    minimumCleanerHeightPx,
} from '@/components/animations/Snowfall/contents';
import {
    advanceSnowCleaner,
    cleanerBladeHeightPx,
    cleanerBladeX,
    cleanerHeightFor,
    cleanerPixelsPerMetre,
    cleanerX,
    createSnowCleaner,
    isCleanerGone,
    isGroundSnowDue,
    isWokenAheadOfBlade,
    strokePace,
    type CleanerHeading,
    type SnowCleaner,
} from '@/components/animations/Snowfall/snowCleaner';

const PAGE_WIDTH = 1280;
const VIEWPORT_HEIGHT = 800;
const FRAME_SECONDS = 1 / 60;

/** Walks him on frame by frame under a steady load for `seconds`. */
function walkFor(
    cleaner: SnowCleaner,
    seconds: number,
    loadShare: number
): SnowCleaner {
    let current = cleaner;
    for (let frame = 0; frame < Math.round(seconds * 60); frame++) {
        current = advanceSnowCleaner(current, FRAME_SECONDS, loadShare);
    }
    return current;
}

describe('cleanerHeightFor', () => {
    it('scales with the viewport, within his smallest and largest size', () => {
        expect(cleanerHeightFor(VIEWPORT_HEIGHT)).toBeCloseTo(
            VIEWPORT_HEIGHT * cleanerHeightRatio
        );
        expect(cleanerHeightFor(200)).toBe(minimumCleanerHeightPx);
        expect(cleanerHeightFor(5000)).toBe(maximumCleanerHeightPx);
    });
});

describe('createSnowCleaner', () => {
    it.each([-1, 1] as const)(
        'starts him wholly off the edge he walks in from when heading %i',
        (heading: CleanerHeading) => {
            const cleaner = createSnowCleaner(
                PAGE_WIDTH,
                VIEWPORT_HEIGHT,
                heading
            );

            expect(cleaner.heading).toBe(heading);
            expect(cleaner.walkedMetres).toBe(0);
            expect(cleaner.effort).toBe(0);
            expect(cleanerX(cleaner)).toBe(cleaner.startX);
            if (heading === -1) {
                expect(cleaner.startX).toBeGreaterThan(PAGE_WIDTH);
                expect(cleaner.finishX).toBeLessThan(0);
            } else {
                expect(cleaner.startX).toBeLessThan(0);
                expect(cleaner.finishX).toBeGreaterThan(PAGE_WIDTH);
            }
            expect(isCleanerGone(cleaner)).toBe(false);
        }
    );

    it('holds his blade a reach ahead of his feet, the way he walks', () => {
        for (const heading of [-1, 1] as const) {
            const cleaner = createSnowCleaner(
                PAGE_WIDTH,
                VIEWPORT_HEIGHT,
                heading
            );

            expect(
                heading * (cleanerBladeX(cleaner) - cleanerX(cleaner))
            ).toBeGreaterThan(0);
        }
    });
});

describe('advanceSnowCleaner', () => {
    it.each([-1, 1] as const)(
        'walks him steadily across the page and off the far edge when heading %i',
        (heading: CleanerHeading) => {
            let cleaner = createSnowCleaner(
                PAGE_WIDTH,
                VIEWPORT_HEIGHT,
                heading
            );
            let previousX = cleanerX(cleaner);
            let frames = 0;
            while (!isCleanerGone(cleaner) && frames < 60 * 60 * 5) {
                cleaner = advanceSnowCleaner(cleaner, FRAME_SECONDS, 0);
                const x = cleanerX(cleaner);
                expect(heading * (x - previousX)).toBeGreaterThan(0);
                previousX = x;
                frames++;
            }

            expect(isCleanerGone(cleaner)).toBe(true);
            expect(
                heading * (cleanerX(cleaner) - cleaner.finishX)
            ).toBeGreaterThan(0);
        }
    );

    it('slows him under a heavy load', () => {
        const cleaner = createSnowCleaner(PAGE_WIDTH, VIEWPORT_HEIGHT, -1);
        const empty = walkFor(cleaner, 10, 0);
        const heavy = walkFor(cleaner, 10, 1);

        expect(heavy.walkedMetres).toBeLessThan(empty.walkedMetres * 0.8);
        expect(empty.walkedMetres).toBeGreaterThan(0);
    });

    it('eases his effort toward the load instead of jumping to it', () => {
        const cleaner = createSnowCleaner(PAGE_WIDTH, VIEWPORT_HEIGHT, -1);
        const afterOneFrame = advanceSnowCleaner(cleaner, FRAME_SECONDS, 1);
        const afterSeconds = walkFor(cleaner, 5, 1);

        expect(afterOneFrame.effort).toBeGreaterThan(0);
        expect(afterOneFrame.effort).toBeLessThan(0.1);
        expect(afterSeconds.effort).toBeGreaterThan(0.95);
        expect(afterSeconds.effort).toBeLessThanOrEqual(1);
    });

    it('caps his effort at a full load, however much more he pushes', () => {
        const cleaner = createSnowCleaner(PAGE_WIDTH, VIEWPORT_HEIGHT, 1);

        expect(walkFor(cleaner, 10, 3).effort).toBeLessThanOrEqual(1);
        expect(walkFor(cleaner, 10, -2).effort).toBe(0);
    });

    it('does not change the cleaner it is given', () => {
        const cleaner = createSnowCleaner(PAGE_WIDTH, VIEWPORT_HEIGHT, 1);
        advanceSnowCleaner(cleaner, 1, 1);

        expect(cleaner.walkedMetres).toBe(0);
        expect(cleaner.effort).toBe(0);
    });
});

describe('strokePace', () => {
    it('surges and eases around his average pace, within the surge', () => {
        const paces = Array.from({ length: 400 }, (_, index) =>
            strokePace((index / 400) * cleanerWalkCycleMetres * 4)
        );

        expect(Math.min(...paces)).toBeGreaterThanOrEqual(
            1 - cleanerStrokeSurge - 1e-9
        );
        expect(Math.max(...paces)).toBeLessThanOrEqual(
            1 + cleanerStrokeSurge + 1e-9
        );
        expect(Math.min(...paces)).toBeLessThan(0.9);
        expect(Math.max(...paces)).toBeGreaterThan(1.1);
        const average =
            paces.reduce((total, pace) => total + pace, 0) / paces.length;
        expect(average).toBeGreaterThan(0.9);
        expect(average).toBeLessThan(1.1);
    });

    it('gives the same stroke the same strength every time', () => {
        expect(strokePace(3.3)).toBe(strokePace(3.3));
    });
});

describe('cleaner scale', () => {
    it('sizes his blade to his height on screen', () => {
        const small = createSnowCleaner(PAGE_WIDTH, 200, -1);
        const large = createSnowCleaner(PAGE_WIDTH, 5000, -1);

        expect(cleanerPixelsPerMetre(small)).toBeCloseTo(
            minimumCleanerHeightPx / cleanerFigureHeightMetres
        );
        expect(cleanerBladeHeightPx(large)).toBeCloseTo(
            (cleanerBladeHeightMetres * maximumCleanerHeightPx) /
                cleanerFigureHeightMetres
        );
        expect(cleanerBladeHeightPx(large)).toBeGreaterThan(
            cleanerBladeHeightPx(small)
        );
    });
});

describe('isGroundSnowDue', () => {
    it('calls him at once when the snow lies deep', () => {
        expect(isGroundSnowDue(cleanerCallAverageDepthPx, 0)).toBe(true);
    });

    it('calls him for thinner snow once the foot of the page has been watched a while', () => {
        expect(
            isGroundSnowDue(cleanerCallVisibleDepthPx, cleanerCallWatchMs - 1)
        ).toBe(false);
        expect(
            isGroundSnowDue(cleanerCallVisibleDepthPx, cleanerCallWatchMs)
        ).toBe(true);
    });

    it('leaves snow too thin to see, however long it is watched', () => {
        expect(
            isGroundSnowDue(cleanerCallVisibleDepthPx - 0.1, 10 * 60 * 1000)
        ).toBe(false);
    });
});

describe('isWokenAheadOfBlade', () => {
    // Heading left, his blade at x 600 and the next column to wake at 500:
    // 500 to 600 is woken and ahead of him, right of 600 he has cleared.
    it('holds the woken stretch between his blade and the next column to wake', () => {
        expect(isWokenAheadOfBlade(550, 600, 500, -1)).toBe(true);
        expect(isWokenAheadOfBlade(500, 600, 500, -1)).toBe(false);
        expect(isWokenAheadOfBlade(450, 600, 500, -1)).toBe(false);
    });

    it('leaves out the ground behind his blade, which he has cleared', () => {
        expect(isWokenAheadOfBlade(600, 600, 500, -1)).toBe(false);
        expect(isWokenAheadOfBlade(900, 600, 500, -1)).toBe(false);
    });

    it('mirrors when he walks to the right', () => {
        expect(isWokenAheadOfBlade(650, 600, 700, 1)).toBe(true);
        expect(isWokenAheadOfBlade(300, 600, 700, 1)).toBe(false);
        expect(isWokenAheadOfBlade(750, 600, 700, 1)).toBe(false);
    });

    it('reaches the far edge once the whole width has woken', () => {
        expect(isWokenAheadOfBlade(0, 600, -1, -1)).toBe(true);
        expect(isWokenAheadOfBlade(PAGE_WIDTH - 1, 600, PAGE_WIDTH, 1)).toBe(
            true
        );
    });
});
