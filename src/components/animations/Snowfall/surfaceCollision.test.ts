import { describe, expect, it } from 'vitest';
import type {
    EffectSurface,
    SurfaceShape,
} from '@/components/animations/PageEffects/effectSurfaces';
import { maximumLedgeGrains } from '@/components/animations/Snowfall/contents';
import { createSnowPile } from '@/components/animations/Snowfall/snowPile';
import {
    collideWithSurface,
    type LandingMode,
} from '@/components/animations/Snowfall/surfaceCollision';
import {
    isSolid,
    topProfileOf,
} from '@/components/animations/Snowfall/surfaceShape';
import {
    createTrackedSurface,
    type TrackedSurface,
} from '@/components/animations/Snowfall/trackedSurface';

const RADIUS = 1;

/** A 40 x 40 box with a solid block in columns 10 to 29, rows 20 to 39. */
function blockShape(): SurfaceShape {
    const width = 40;
    const height = 40;
    const solid = new Uint8Array(width * height);
    for (let row = 20; row < height; row++) {
        for (let column = 10; column < 30; column++) {
            solid[row * width + column] = 1;
        }
    }
    return { width, height, solid };
}

/**
 * A 40 x 40 box with an overhang: a thin bar across the top (rows 2 and 3,
 * columns 0 to 19) and, well below it, a wide base (rows 30 to 39, every
 * column). Snow drifting in under the bar comes down on the base: a ledge
 * below the letter's top.
 */
function overhangShape(): SurfaceShape {
    const width = 40;
    const height = 40;
    const solid = new Uint8Array(width * height);
    for (let column = 0; column < 20; column++) {
        solid[2 * width + column] = 1;
        solid[3 * width + column] = 1;
    }
    for (let row = 30; row < height; row++) {
        for (let column = 0; column < width; column++) {
            solid[row * width + column] = 1;
        }
    }
    return { width, height, solid };
}

/** A letter at rest with the given solid body and an empty pile on top. */
function trackedWith(shape: SurfaceShape): TrackedSurface {
    const surface: EffectSurface = {
        element: {} as HTMLElement,
        readPose: () => ({ offsetX: 0, offsetY: 0, rotationDegrees: 0 }),
        readShape: () => shape,
    };
    const tracked = createTrackedSurface(1, surface);
    tracked.shape = shape;
    tracked.pile = createSnowPile(topProfileOf(shape), 6);
    return tracked;
}

/** A steady sequence of pseudo-random numbers in [0, 1). */
function seededRandom(seed: number): () => number {
    let state = seed;
    return () => {
        state = (state * 16807) % 2147483647;
        return state / 2147483647;
    };
}

describe('collideWithSurface', () => {
    it('lets snow that misses the letter fall on', () => {
        expect(
            collideWithSurface(
                trackedWith(blockShape()),
                { x: 5, y: 5 },
                { x: 5, y: 8 },
                RADIUS,
                'settle'
            )
        ).toEqual({ kind: 'clear' });
    });

    it('lets everything through a surface with no shape read yet', () => {
        const tracked = trackedWith(blockShape());
        tracked.shape = null;
        tracked.pile = null;

        expect(
            collideWithSurface(
                tracked,
                { x: 15, y: 18 },
                { x: 15, y: 25 },
                RADIUS,
                'settle'
            )
        ).toEqual({ kind: 'clear' });
    });

    it.each<[LandingMode, unknown]>([
        ['settle', { kind: 'landed', x: 15 }],
        ['melt', { kind: 'settled' }],
        ['bounce', { kind: 'deflected', x: 15, y: 20 - RADIUS }],
    ])(
        'meets snow coming down on the top of the letter to %s',
        (landing, contact) => {
            expect(
                collideWithSurface(
                    trackedWith(blockShape()),
                    { x: 15, y: 17 },
                    { x: 15, y: 19.5 },
                    RADIUS,
                    landing
                )
            ).toEqual(contact);
        }
    );

    it('lands snow on the snow already lying there, not the bare ink', () => {
        const tracked = trackedWith(blockShape());
        tracked.pile!.depth[15] = 4;

        expect(
            collideWithSurface(
                tracked,
                { x: 15, y: 13 },
                { x: 15, y: 15.5 },
                RADIUS,
                'settle'
            )
        ).toEqual({ kind: 'landed', x: 15 });
    });

    it('stops snow drifting into the side of the letter where it was', () => {
        expect(
            collideWithSurface(
                trackedWith(blockShape()),
                { x: 8, y: 25 },
                { x: 10.5, y: 25 },
                RADIUS,
                'settle'
            )
        ).toEqual({ kind: 'deflected', x: 8, y: 25 });
    });

    it('pushes snow out of a letter moved onto it, to the nearest open air', () => {
        const contact = collideWithSurface(
            trackedWith(blockShape()),
            { x: 12, y: 25 },
            { x: 12, y: 25 },
            RADIUS,
            'settle'
        );

        expect(contact).toEqual({ kind: 'deflected', x: 9 - RADIUS, y: 25 });
    });

    it('rests snow drifting in under an overhang on the ledge below', () => {
        const tracked = trackedWith(overhangShape());
        const contact = collideWithSurface(
            tracked,
            { x: 10, y: 27 },
            { x: 10, y: 30.2 },
            RADIUS,
            'settle'
        );

        expect(contact).toEqual({ kind: 'settled' });
        expect(tracked.ledgeGrains).toHaveLength(1);
        const [grain] = tracked.ledgeGrains;
        expect(grain.x).toBe(10);
        expect(grain.y).toBeCloseTo(30 - RADIUS * 0.7);
        expect(isSolid(overhangShape(), grain.x, grain.y)).toBe(false);
    });

    it('keeps no ledge grain for powder, or once the ledges are full', () => {
        const meltingOn = trackedWith(overhangShape());
        expect(
            collideWithSurface(
                meltingOn,
                { x: 10, y: 27 },
                { x: 10, y: 30.2 },
                RADIUS,
                'melt'
            )
        ).toEqual({ kind: 'settled' });
        expect(meltingOn.ledgeGrains).toHaveLength(0);

        const full = trackedWith(overhangShape());
        full.ledgeGrains = Array.from({ length: maximumLedgeGrains }, () => ({
            x: 1,
            y: 1,
            radius: 1,
        }));
        collideWithSurface(
            full,
            { x: 10, y: 27 },
            { x: 10, y: 30.2 },
            RADIUS,
            'settle'
        );
        expect(full.ledgeGrains).toHaveLength(maximumLedgeGrains);
    });

    it('never leaves snow inside the ink, from any side', () => {
        const shape = blockShape();
        const random = seededRandom(7);
        let contacts = 0;
        for (let trial = 0; trial < 5000; trial++) {
            const before = { x: random() * 40, y: random() * 40 };
            if (
                isSolid(shape, before.x, before.y) ||
                isSolid(shape, before.x, before.y + RADIUS * 0.5)
            ) {
                continue;
            }
            const after = {
                x: before.x + (random() - 0.5) * 6,
                y: before.y + (random() - 0.2) * 4,
            };
            const contact = collideWithSurface(
                trackedWith(shape),
                before,
                after,
                RADIUS,
                'settle'
            );
            if (contact.kind === 'clear') {
                expect(isSolid(shape, after.x, after.y)).toBe(false);
            }
            if (contact.kind === 'deflected') {
                expect(isSolid(shape, contact.x, contact.y)).toBe(false);
            }
            if (contact.kind !== 'clear') {
                contacts++;
            }
        }

        expect(contacts).toBeGreaterThan(100);
    });
});
