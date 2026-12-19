import { describe, expect, it } from 'vitest';
import {
    boundsOverlap,
    frameBounds,
    isInsideBounds,
    toLocalPoint,
    toViewportPoint,
    type SurfaceFrame,
} from '@/components/animations/Snowfall/surfaceGeometry';

/** A 40 x 60 letter box at (100, 200), its origin at its centre. */
function letterFrame(overrides: Partial<SurfaceFrame> = {}): SurfaceFrame {
    return {
        left: 100,
        top: 200,
        width: 40,
        height: 60,
        originX: 20,
        originY: 30,
        offsetX: 0,
        offsetY: 0,
        rotationRadians: 0,
        ...overrides,
    };
}

describe('toViewportPoint', () => {
    it('places a point of a box at rest at its corner plus the point', () => {
        expect(toViewportPoint(letterFrame(), 5, 7)).toEqual({
            x: 105,
            y: 207,
        });
    });

    it('moves the point with the pull on the box', () => {
        const point = toViewportPoint(
            letterFrame({ offsetX: 12, offsetY: -8 }),
            5,
            7
        );

        expect(point.x).toBeCloseTo(117);
        expect(point.y).toBeCloseTo(199);
    });

    it('turns the point about the transform origin, clockwise on screen', () => {
        const frame = letterFrame({ rotationRadians: Math.PI / 2 });
        const origin = toViewportPoint(frame, 20, 30);
        // A point to the right of the origin swings below it.
        const rightOfOrigin = toViewportPoint(frame, 30, 30);

        expect(origin.x).toBeCloseTo(120);
        expect(origin.y).toBeCloseTo(230);
        expect(rightOfOrigin.x).toBeCloseTo(120);
        expect(rightOfOrigin.y).toBeCloseTo(240);
    });
});

describe('toLocalPoint', () => {
    it.each([0, 0.3, -1.2, Math.PI])(
        'undoes toViewportPoint at a rotation of %f radians',
        (rotationRadians) => {
            const frame = letterFrame({
                offsetX: 9,
                offsetY: -14,
                rotationRadians,
            });
            const viewport = toViewportPoint(frame, 3, 51);
            const local = toLocalPoint(frame, viewport.x, viewport.y);

            expect(local.x).toBeCloseTo(3);
            expect(local.y).toBeCloseTo(51);
        }
    );
});

describe('frameBounds', () => {
    it.each([0, 0.4, 1.1, 2.5])(
        'holds every corner of the box at a rotation of %f radians',
        (rotationRadians) => {
            const frame = letterFrame({ offsetX: 5, rotationRadians });
            const bounds = frameBounds(frame, 0);
            const corners = [
                [0, 0],
                [40, 0],
                [0, 60],
                [40, 60],
            ];

            for (const [localX, localY] of corners) {
                const corner = toViewportPoint(frame, localX, localY);
                expect(
                    isInsideBounds(bounds, corner.x, corner.y),
                    `corner ${localX},${localY}`
                ).toBe(true);
            }
        }
    );

    it('grows by the padding on every side', () => {
        const tight = frameBounds(letterFrame(), 0);
        const padded = frameBounds(letterFrame(), 8);

        expect(padded.left).toBeCloseTo(tight.left - 8);
        expect(padded.top).toBeCloseTo(tight.top - 8);
        expect(padded.right).toBeCloseTo(tight.right + 8);
        expect(padded.bottom).toBeCloseTo(tight.bottom + 8);
    });
});

describe('isInsideBounds', () => {
    const bounds = { left: 0, top: 0, right: 10, bottom: 10 };

    it('counts points on the edge as inside', () => {
        expect(isInsideBounds(bounds, 0, 10)).toBe(true);
        expect(isInsideBounds(bounds, 5, 5)).toBe(true);
    });

    it('counts points beyond any edge as outside', () => {
        expect(isInsideBounds(bounds, -0.1, 5)).toBe(false);
        expect(isInsideBounds(bounds, 5, 10.1)).toBe(false);
    });
});

describe('boundsOverlap', () => {
    const bounds = { left: 0, top: 0, right: 10, bottom: 10 };

    it('overlaps a rectangle sharing any area, either way round', () => {
        const other = { left: 5, top: 5, right: 20, bottom: 20 };

        expect(boundsOverlap(bounds, other)).toBe(true);
        expect(boundsOverlap(other, bounds)).toBe(true);
    });

    it('does not overlap one that only touches its edge or lies apart', () => {
        expect(
            boundsOverlap(bounds, { left: 10, top: 0, right: 20, bottom: 10 })
        ).toBe(false);
        expect(
            boundsOverlap(bounds, { left: 0, top: 30, right: 10, bottom: 40 })
        ).toBe(false);
    });
});
