import { describe, expect, it } from 'vitest';
import {
    grainsFromSnow,
    snowGrainArea,
    stepGrains,
    type GrainColliders,
    type SnowGrain,
} from '@/components/animations/Snowfall/granularSnow';

const FRAME_SECONDS = 1 / 60;
const FLOOR_Y = 100;
const PAGE_WIDTH = 400;

/** Flat ground at FLOOR_Y, no blade. */
const flatGround: GrainColliders = {
    floorAt: () => FLOOR_Y,
    blade: null,
    pageWidth: PAGE_WIDTH,
};

/** A grain at rest (no velocity) at (x, y). */
function grainAt(x: number, y: number, radius = 2): SnowGrain {
    return {
        x,
        y,
        previousX: x,
        previousY: y,
        radius,
        stillFrames: 0,
        escapeSeconds: 0,
    };
}

/** Steps the grains `frames` times, one frame each. */
function stepFrames(
    grains: SnowGrain[],
    colliders: GrainColliders,
    frames: number
): SnowGrain[] {
    let current = grains;
    for (let frame = 0; frame < frames; frame++) {
        current = stepGrains(current, colliders, FRAME_SECONDS);
    }
    return current;
}

/** A heap of woken snow: `stretches` stretches of a grain across, `depth` deep. */
function wokenHeap(stretches: number, depth: number): SnowGrain[] {
    const radius = 1.5;
    const grains: SnowGrain[] = [];
    let spareArea = 0;
    for (let stretch = 0; stretch < stretches; stretch++) {
        const woken = grainsFromSnow(
            20 + stretch * radius * 2,
            radius * 2,
            depth,
            FLOOR_Y,
            radius,
            spareArea,
            () => 0.5
        );
        grains.push(...woken.grains);
        spareArea = woken.spareArea;
    }
    return grains;
}

describe('snowGrainArea', () => {
    it('is the space a grain takes in honeycomb packing: a grain wide, a row tall', () => {
        const radius = 2;

        expect(snowGrainArea(radius)).toBeCloseTo(
            2 * radius * Math.sqrt(3) * radius
        );
    });
});

describe('grainsFromSnow', () => {
    it('keeps every bit of the snow: the grains plus what is left over', () => {
        const radius = 1.5;
        const width = 3;
        const depth = 11;
        const { grains, spareArea } = grainsFromSnow(
            0,
            width,
            depth,
            FLOOR_Y,
            radius,
            0.4,
            () => 0
        );

        expect(grains.length * snowGrainArea(radius) + spareArea).toBeCloseTo(
            width * depth + 0.4
        );
        expect(spareArea).toBeGreaterThanOrEqual(0);
        expect(spareArea).toBeLessThan(snowGrainArea(radius));
    });

    it('carries the left over snow into the next stretch', () => {
        const radius = 1.5;
        const first = grainsFromSnow(0, 3, 5, FLOOR_Y, radius, 0, () => 0);
        const second = grainsFromSnow(
            3,
            3,
            5,
            FLOOR_Y,
            radius,
            first.spareArea,
            () => 0
        );
        const totalGrains = first.grains.length + second.grains.length;

        expect(
            totalGrains * snowGrainArea(radius) + second.spareArea
        ).toBeCloseTo(2 * 3 * 5);
    });

    it('lays the grains in honeycomb rows, standing on the floor', () => {
        const radius = 2;
        const { grains } = grainsFromSnow(
            10,
            4,
            40,
            FLOOR_Y,
            radius,
            0,
            () => 0
        );

        expect(grains.length).toBeGreaterThan(3);
        expect(grains[0].y + radius).toBeCloseTo(FLOOR_Y);
        for (let row = 0; row < grains.length; row++) {
            const grain = grains[row];
            const expectedX = 10 + radius * (row % 2 === 0 ? 0.5 : 1.5);
            expect(grain.x).toBeCloseTo(expectedX);
            expect(grain.y).toBeCloseTo(
                FLOOR_Y - radius - row * radius * Math.sqrt(3)
            );
            expect(grain.previousX).toBe(grain.x);
            expect(grain.previousY).toBe(grain.y);
            expect(grain.escapeSeconds).toBe(0);
        }
    });

    it('varies each grain a little smaller than the radius, never larger', () => {
        const radius = 2;
        const smallest = grainsFromSnow(0, 4, 20, FLOOR_Y, radius, 0, () => 0);
        const largest = grainsFromSnow(
            0,
            4,
            20,
            FLOOR_Y,
            radius,
            0,
            () => 0.999
        );

        for (const grain of smallest.grains) {
            expect(grain.radius).toBeCloseTo(radius * 0.97);
        }
        for (const grain of largest.grains) {
            expect(grain.radius).toBeLessThanOrEqual(radius);
            expect(grain.radius).toBeGreaterThan(radius * 0.99);
        }
    });

    it('makes no grains from less snow than one grain holds', () => {
        const { grains, spareArea } = grainsFromSnow(
            0,
            1,
            1,
            FLOOR_Y,
            2,
            0,
            () => 0
        );

        expect(grains).toEqual([]);
        expect(spareArea).toBeCloseTo(1);
    });
});

describe('stepGrains', () => {
    it('drops a grain under gravity onto the floor, where it lands dead', () => {
        let grains = [grainAt(50, 20)];
        let deepestBelowFloor = -Infinity;
        for (let frame = 0; frame < 240; frame++) {
            grains = stepGrains(grains, flatGround, FRAME_SECONDS);
            deepestBelowFloor = Math.max(
                deepestBelowFloor,
                grains[0].y + grains[0].radius - FLOOR_Y
            );
        }

        expect(deepestBelowFloor).toBeLessThanOrEqual(1e-9);
        expect(grains[0].y + grains[0].radius).toBeCloseTo(FLOOR_Y);
        expect(grains[0].x).toBe(50);
        expect(grains[0].stillFrames).toBeGreaterThan(30);
    });

    it('never lets a heap of woken snow sink below the floor', () => {
        let grains = wokenHeap(20, 6);
        for (let frame = 0; frame < 120; frame++) {
            grains = stepGrains(grains, flatGround, FRAME_SECONDS);
            for (const grain of grains) {
                expect(grain.y + grain.radius).toBeLessThanOrEqual(
                    FLOOR_Y + 1e-9
                );
            }
        }
    });

    it('keeps a settled heap where it lies', () => {
        let grains = stepFrames(wokenHeap(20, 6), flatGround, 120);
        const settled = grains.map((grain) => ({ x: grain.x, y: grain.y }));
        grains = stepFrames(grains, flatGround, 60);

        expect(grains).toHaveLength(settled.length);
        grains.forEach((grain, index) => {
            expect(
                Math.hypot(
                    grain.x - settled[index].x,
                    grain.y - settled[index].y
                )
            ).toBeLessThan(grain.radius / 2);
        });
    });

    it.each([1, -1] as const)(
        'shoves snow ahead of a blade heading %i, never through it',
        (heading) => {
            const startX = 200;
            let bladeX = startX - heading * 4;
            let grains = [grainAt(startX, FLOOR_Y - 2)];
            for (let frame = 0; frame < 60; frame++) {
                bladeX += heading * 0.5;
                grains = stepGrains(
                    grains,
                    {
                        floorAt: () => FLOOR_Y,
                        blade: {
                            x: bladeX,
                            top: FLOOR_Y - 20,
                            bottom: FLOOR_Y,
                            heading,
                        },
                        pageWidth: PAGE_WIDTH,
                    },
                    FRAME_SECONDS
                );
                expect(heading * (grains[0].x - bladeX)).toBeGreaterThanOrEqual(
                    grains[0].radius - 1e-9
                );
            }

            expect(heading * (grains[0].x - startX)).toBeGreaterThan(20);
        }
    );

    it('lets a grain higher than the blade tumble over it', () => {
        const grains = stepGrains(
            [grainAt(200, FLOOR_Y - 30)],
            {
                floorAt: () => FLOOR_Y,
                blade: {
                    x: 201,
                    top: FLOOR_Y - 20,
                    bottom: FLOOR_Y,
                    heading: 1,
                },
                pageWidth: PAGE_WIDTH,
            },
            FRAME_SECONDS
        );

        expect(grains[0].x).toBe(200);
    });

    it('drops grains pushed off either edge of the page', () => {
        const grains = stepGrains(
            [
                grainAt(-10, FLOOR_Y - 2),
                grainAt(200, FLOOR_Y - 2),
                grainAt(PAGE_WIDTH + 10, FLOOR_Y - 2),
            ],
            flatGround,
            FRAME_SECONDS
        );

        expect(grains.map((grain) => grain.x)).toEqual([200]);
    });

    it('lets an escaping grain fade out, then drops it', () => {
        const escaping = { ...grainAt(200, FLOOR_Y - 2), escapeSeconds: 0.1 };

        const stillFading = stepGrains([escaping], flatGround, FRAME_SECONDS);
        expect(stillFading).toHaveLength(1);
        expect(stillFading[0].escapeSeconds).toBeCloseTo(0.1 - FRAME_SECONDS);

        const gone = stepFrames(stillFading, flatGround, 10);
        expect(gone).toEqual([]);
    });

    it('pushes overlapping grains apart without throwing them', () => {
        let grains = [grainAt(100, FLOOR_Y - 2), grainAt(101, FLOOR_Y - 2)];
        grains = stepFrames(grains, flatGround, 60);
        const [left, right] = grains;

        expect(Math.hypot(right.x - left.x, right.y - left.y)).toBeGreaterThan(
            (left.radius + right.radius) * 0.9
        );
        expect(Math.abs(left.x - 100)).toBeLessThan(5);
        expect(Math.abs(right.x - 101)).toBeLessThan(5);
    });
});
