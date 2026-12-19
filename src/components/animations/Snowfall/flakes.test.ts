import { describe, expect, it } from 'vitest';
import {
    breezeSpeed,
    maximumFallSpeed,
    maximumFlakeCount,
    maximumFlakeRadius,
    minimumFallSpeed,
    minimumFlakeCount,
    minimumFlakeRadius,
    snowAirMarginPx,
} from '@/components/animations/Snowfall/contents';
import {
    advanceFlake,
    createFlake,
    firstFallY,
    flakeCountForColumn,
    flakeX,
    skyFlakeY,
    snowColumnFor,
    type Snowflake,
} from '@/components/animations/Snowfall/flakes';

/** A random source that always returns the same value. */
function constantRandom(value: number) {
    return () => value;
}

/** A small seeded generator, so a long run of draws is repeatable. */
function seededRandom(seed: number) {
    let state = seed;
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
    };
}

function sampleFlake(overrides: Partial<Snowflake> = {}): Snowflake {
    return {
        nearness: 0.5,
        driftX: 400,
        y: 300,
        radius: 2,
        fallSpeed: 40,
        swayAmplitude: 8,
        swayFrequency: 0.8,
        swayPhase: 0,
        opacity: 0.8,
        ...overrides,
    };
}

describe('snowColumnFor', () => {
    it('spans the page with a margin of sky above and ground below', () => {
        const column = snowColumnFor(1280, 3000);

        expect(column.width).toBe(1280);
        expect(column.groundY).toBe(3000 + snowAirMarginPx);
        expect(column.columnHeight).toBe(3000 + 2 * snowAirMarginPx);
        // The top of the sky sits the margin above the page's top edge.
        expect(column.groundY - column.columnHeight).toBe(-snowAirMarginPx);
    });
});

describe('flakeCountForColumn', () => {
    it('keeps a few flakes on a tiny page', () => {
        expect(
            flakeCountForColumn({ width: 10, groundY: 10, columnHeight: 10 })
        ).toBe(minimumFlakeCount);
    });

    it('caps the flakes on a huge page', () => {
        expect(
            flakeCountForColumn({
                width: 4000,
                groundY: 100000,
                columnHeight: 100000,
            })
        ).toBe(maximumFlakeCount);
    });

    it('grows with the area of the column in between', () => {
        const short = flakeCountForColumn(snowColumnFor(1280, 1500));
        const tall = flakeCountForColumn(snowColumnFor(1280, 3000));

        expect(short).toBeGreaterThan(minimumFlakeCount);
        expect(tall).toBeGreaterThan(short);
        expect(tall).toBeLessThan(maximumFlakeCount);
    });
});

describe('createFlake', () => {
    it('makes far flakes small and slow, near ones big and fast', () => {
        const far = createFlake(1000, 0, constantRandom(0.1));
        const near = createFlake(1000, 0, constantRandom(0.95));

        expect(near.nearness).toBeGreaterThan(far.nearness);
        expect(near.radius).toBeGreaterThan(far.radius);
        expect(near.fallSpeed).toBeGreaterThan(far.fallSpeed);
        expect(near.opacity).toBeGreaterThan(far.opacity);
    });

    it('stays within the flake size, speed and opacity bounds', () => {
        for (const value of [0, 0.25, 0.5, 0.75, 0.999]) {
            const flake = createFlake(1000, 120, constantRandom(value));

            expect(flake.y).toBe(120);
            expect(flake.radius).toBeGreaterThanOrEqual(minimumFlakeRadius);
            expect(flake.radius).toBeLessThanOrEqual(maximumFlakeRadius);
            expect(flake.fallSpeed).toBeGreaterThanOrEqual(
                minimumFallSpeed * 0.85
            );
            expect(flake.fallSpeed).toBeLessThanOrEqual(
                maximumFallSpeed * 1.15
            );
            expect(flake.driftX).toBeGreaterThanOrEqual(0);
            expect(flake.driftX).toBeLessThan(1000);
            expect(flake.opacity).toBeGreaterThan(0);
            expect(flake.opacity).toBeLessThanOrEqual(1);
        }
    });

    it('biases towards far flakes, as most snow is seen far off', () => {
        const random = seededRandom(7);
        const flakes = Array.from({ length: 1000 }, () =>
            createFlake(1000, 0, random)
        );
        const farShare =
            flakes.filter((flake) => flake.nearness < 0.5).length /
            flakes.length;

        // Two draws multiplied fall under a half about 85% of the time.
        expect(farShare).toBeGreaterThan(0.75);
    });
});

describe('where flakes start', () => {
    const column = snowColumnFor(1280, 2000);

    it('starts the first fall above the page, within one column height', () => {
        for (const value of [0, 0.3, 0.999]) {
            const y = firstFallY(column, 2, constantRandom(value));

            expect(y).toBeLessThan(0);
            expect(y).toBeGreaterThanOrEqual(-2 - column.columnHeight);
        }
    });

    it('starts later flakes in the sky above the page', () => {
        for (const value of [0, 0.5, 0.999]) {
            const y = skyFlakeY(400, constantRandom(value));

            expect(y).toBeLessThanOrEqual(-snowAirMarginPx);
            expect(y).toBeGreaterThan(-snowAirMarginPx - 400);
        }
    });
});

describe('flakeX', () => {
    it('sways either side of the drift line', () => {
        const flake = sampleFlake({ driftX: 100, swayAmplitude: 10 });

        expect(flakeX({ ...flake, swayPhase: 0 })).toBeCloseTo(100);
        expect(flakeX({ ...flake, swayPhase: Math.PI / 2 })).toBeCloseTo(110);
        expect(flakeX({ ...flake, swayPhase: -Math.PI / 2 })).toBeCloseTo(90);
    });
});

describe('advanceFlake', () => {
    const column = snowColumnFor(1280, 2000);
    const random = constantRandom(0.5);

    it('falls at about its own speed and drifts with the breeze', () => {
        const flake = sampleFlake();
        const moved = advanceFlake(flake, 1, column, random);

        expect(moved.y - flake.y).toBeGreaterThanOrEqual(
            flake.fallSpeed * 0.75
        );
        expect(moved.y - flake.y).toBeLessThanOrEqual(flake.fallSpeed * 1.25);
        expect(moved.driftX - flake.driftX).toBeCloseTo(breezeSpeed);
        expect(moved.swayPhase).toBeCloseTo(flake.swayFrequency);
    });

    it('keeps falling, frame after frame, until it reaches the ground', () => {
        let flake = sampleFlake({ y: 0 });
        let previousY = flake.y;
        for (let frame = 0; frame < 120; frame++) {
            flake = advanceFlake(flake, 1 / 60, column, random);
            expect(flake.y).toBeGreaterThan(previousY);
            previousY = flake.y;
        }
    });

    it('starts again at the top of the sky once past the ground', () => {
        const flake = sampleFlake({ y: column.groundY + 2 + 10, radius: 2 });
        const reborn = advanceFlake(flake, 1 / 60, column, random);

        expect(reborn.y).toBeCloseTo(-snowAirMarginPx + 10);
        expect(reborn.y).toBeLessThan(0);
    });

    it('wraps round when it drifts off the right side', () => {
        const flake = sampleFlake({
            driftX: column.width + 8 + 2 + 0.01,
            swayAmplitude: 8,
            radius: 2,
        });
        const wrapped = advanceFlake(flake, 1 / 60, column, random);

        expect(wrapped.driftX).toBe(-10);
    });

    it('lets stirred air lift far flakes more than near ones', () => {
        const far = sampleFlake({ nearness: 0 });
        const near = sampleFlake({ nearness: 1 });
        const airLiftY = -200;

        const farMoved = advanceFlake(far, 0.1, column, random, airLiftY);
        const nearMoved = advanceFlake(near, 0.1, column, random, airLiftY);

        expect(farMoved.y).toBeLessThan(nearMoved.y);
        expect(farMoved.y).toBeLessThan(far.y);
    });
});
