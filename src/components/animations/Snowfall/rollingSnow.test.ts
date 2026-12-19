import { describe, expect, it } from 'vitest';
import type { LooseClump } from '@/components/animations/Snowfall/looseSnow';
import {
    groundSnowGradientAt,
    rollChunk,
} from '@/components/animations/Snowfall/rollingSnow';
import {
    createSnowPile,
    type SnowPile,
} from '@/components/animations/Snowfall/snowPile';

const FRAME_SECONDS = 1 / 60;
const PAGE_HEIGHT = 500;
const GROUND_WIDTH = 200;

/** Ground snow whose depth in each column is `depthAt(column)`. */
function groundWith(depthAt: (column: number) => number): SnowPile {
    const ground = createSnowPile(new Float32Array(GROUND_WIDTH), 1000);
    for (let column = 0; column < GROUND_WIDTH; column++) {
        ground.depth[column] = depthAt(column);
    }
    return ground;
}

const flatGround = groundWith(() => 5);
/** Snow rising steeply to the right, 1 px deeper per px. */
const risingGround = groundWith((column) => column);

function rollingChunk(overrides: Partial<LooseClump> = {}): LooseClump {
    return {
        x: 100,
        y: 0,
        velocityX: 0,
        velocityY: 0,
        radius: 2,
        area: 4,
        opacity: 1,
        drag: 0,
        settles: true,
        isRolling: true,
        rolledSeconds: 0,
        ignoredSurfaceId: null,
        graceUntilMs: 0,
        ...overrides,
    };
}

describe('groundSnowGradientAt', () => {
    it('is flat on even snow and rises with snow deepening to the right', () => {
        expect(groundSnowGradientAt(flatGround, 100)).toBe(0);
        expect(groundSnowGradientAt(risingGround, 100)).toBeCloseTo(1);
    });

    it('counts a wall behind the point as its full height', () => {
        const wallToTheRight = { x: 102, height: 40, heading: -1 as const };
        const wallToTheLeft = { x: 98, height: 40, heading: 1 as const };

        expect(
            groundSnowGradientAt(flatGround, 100, wallToTheRight)
        ).toBeGreaterThan(0);
        expect(
            groundSnowGradientAt(flatGround, 100, wallToTheLeft)
        ).toBeLessThan(0);
    });
});

describe('rollChunk', () => {
    it('rolls a chunk down the slope and keeps it on the snow', () => {
        const outcome = rollChunk(
            rollingChunk(),
            risingGround,
            PAGE_HEIGHT,
            FRAME_SECONDS
        );

        expect(outcome.kind).toBe('rolling');
        if (outcome.kind !== 'rolling') {
            return;
        }
        expect(outcome.clump.velocityX).toBeLessThan(0);
        expect(outcome.clump.x).toBeLessThan(100);
        expect(outcome.clump.y).toBe(
            PAGE_HEIGHT - Math.floor(outcome.clump.x) - outcome.clump.radius
        );
        expect(outcome.clump.velocityY).toBe(0);
        expect(outcome.clump.rolledSeconds).toBeCloseTo(FRAME_SECONDS);
    });

    it('slows a chunk rolling across flat snow by its stickiness', () => {
        const outcome = rollChunk(
            rollingChunk({ velocityX: 100 }),
            flatGround,
            PAGE_HEIGHT,
            FRAME_SECONDS
        );

        expect(outcome.kind).toBe('rolling');
        if (outcome.kind !== 'rolling') {
            return;
        }
        expect(outcome.clump.velocityX).toBeGreaterThan(0);
        expect(outcome.clump.velocityX).toBeLessThan(100);
        expect(outcome.clump.y).toBe(PAGE_HEIGHT - 5 - 2);
    });

    it('comes to rest on flat snow once it has all but stopped', () => {
        expect(
            rollChunk(
                rollingChunk({ velocityX: 2 }),
                flatGround,
                PAGE_HEIGHT,
                FRAME_SECONDS
            )
        ).toEqual({ kind: 'rested' });
    });

    it('rests after rolling a few seconds, whatever its speed', () => {
        expect(
            rollChunk(
                rollingChunk({ velocityX: 100, rolledSeconds: 3.1 }),
                flatGround,
                PAGE_HEIGHT,
                FRAME_SECONDS
            )
        ).toEqual({ kind: 'rested' });
    });

    it('rolls a chunk over the page edge off the page', () => {
        expect(
            rollChunk(
                rollingChunk({ x: 0.5, velocityX: -100 }),
                flatGround,
                PAGE_HEIGHT,
                0.1
            )
        ).toEqual({ kind: 'gone' });
        expect(
            rollChunk(
                rollingChunk({ x: GROUND_WIDTH - 0.5, velocityX: 100 }),
                flatGround,
                PAGE_HEIGHT,
                0.1
            )
        ).toEqual({ kind: 'gone' });
    });

    it('rolls down into a hollow and comes to rest near its foot', () => {
        const hollow = groundWith((column) => Math.abs(column - 100));
        let chunk = rollingChunk({ x: 130 });
        let outcome = rollChunk(chunk, hollow, PAGE_HEIGHT, FRAME_SECONDS);
        for (
            let frame = 0;
            frame < 4 * 60 && outcome.kind === 'rolling';
            frame++
        ) {
            chunk = outcome.clump;
            outcome = rollChunk(chunk, hollow, PAGE_HEIGHT, FRAME_SECONDS);
        }

        expect(outcome.kind).toBe('rested');
        expect(Math.abs(chunk.x - 100)).toBeLessThan(20);
    });

    it.each([
        { heading: -1 as const, startX: 95, velocityX: 300 },
        { heading: 1 as const, startX: 105, velocityX: -300 },
    ])(
        'bounces off the face of a wall heading $heading instead of rolling through',
        ({ heading, startX, velocityX }) => {
            const wall = { x: 100, height: 20, heading };
            const outcome = rollChunk(
                rollingChunk({ x: startX, velocityX }),
                flatGround,
                PAGE_HEIGHT,
                1 / 20,
                wall
            );

            expect(outcome.kind).toBe('rolling');
            if (outcome.kind !== 'rolling') {
                return;
            }
            expect(outcome.clump.x).toBe(wall.x + heading * 2);
            expect(Math.sign(outcome.clump.velocityX)).toBe(heading);
            expect(Math.abs(outcome.clump.velocityX)).toBeLessThan(
                Math.abs(velocityX)
            );
        }
    );
});
