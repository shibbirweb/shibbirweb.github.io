import { describe, expect, it } from 'vitest';
import type { SurfaceShape } from '@/components/animations/PageEffects/effectSurfaces';
import {
    firstSolidRowBelow,
    isSolid,
    nearestOpenX,
    topProfileOf,
} from '@/components/animations/Snowfall/surfaceShape';

/**
 * A 10 x 10 shape like a small "T": a bar across rows 2 and 3 (columns 1 to
 * 8) on a stem at columns 4 and 5 down to the bottom. Column 0 and 9 are open.
 */
function teeShape(): SurfaceShape {
    const width = 10;
    const height = 10;
    const solid = new Uint8Array(width * height);
    for (let column = 1; column <= 8; column++) {
        solid[2 * width + column] = 1;
        solid[3 * width + column] = 1;
    }
    for (let row = 4; row < height; row++) {
        solid[row * width + 4] = 1;
        solid[row * width + 5] = 1;
    }
    return { width, height, solid };
}

describe('isSolid', () => {
    it('is solid in the ink and open around it', () => {
        const shape = teeShape();

        expect(isSolid(shape, 2, 2)).toBe(true);
        expect(isSolid(shape, 4.9, 8.5)).toBe(true);
        expect(isSolid(shape, 2, 5)).toBe(false);
        expect(isSolid(shape, 0, 2)).toBe(false);
    });

    it('treats everything outside the box as open air', () => {
        const shape = teeShape();

        expect(isSolid(shape, -1, 2)).toBe(false);
        expect(isSolid(shape, 4, -0.5)).toBe(false);
        expect(isSolid(shape, 10, 2)).toBe(false);
        expect(isSolid(shape, 4, 10)).toBe(false);
    });
});

describe('topProfileOf', () => {
    it('finds the topmost ink in each column, -1 where there is none', () => {
        expect([...topProfileOf(teeShape())]).toEqual([
            -1, 2, 2, 2, 2, 2, 2, 2, 2, -1,
        ]);
    });
});

describe('firstSolidRowBelow', () => {
    it('finds the first edge a straight fall down a column meets', () => {
        const shape = teeShape();

        expect(firstSolidRowBelow(shape, 2, 0, 9)).toBe(2);
        expect(firstSolidRowBelow(shape, 4, 5, 9)).toBe(5);
    });

    it('meets nothing in an open column or above the range', () => {
        const shape = teeShape();

        expect(firstSolidRowBelow(shape, 0, 0, 9)).toBeNull();
        expect(firstSolidRowBelow(shape, 2, 4, 9)).toBeNull();
        expect(firstSolidRowBelow(shape, 2, 0, 1)).toBeNull();
    });

    it('clamps the range to the box', () => {
        expect(firstSolidRowBelow(teeShape(), 4, -20, 40)).toBe(2);
    });
});

describe('nearestOpenX', () => {
    it('finds the closest open column either side, nearer side first', () => {
        const shape = teeShape();

        // Inside the stem at column 4: column 3 to the left is open.
        expect(nearestOpenX(shape, 4, 6, 1, 5)).toBe(3);
        // Inside the stem at column 5: column 4 is ink, so it is column 6.
        expect(nearestOpenX(shape, 5, 6, 1, 5)).toBe(6);
    });

    it('needs both the top and the bottom of the body to be clear', () => {
        const shape = teeShape();

        // At row 1, two rows deep, the bar blocks columns 1 to 8.
        expect(nearestOpenX(shape, 3, 1, 2, 5)).toBe(0);
    });

    it('gives up beyond its reach', () => {
        expect(nearestOpenX(teeShape(), 3, 2, 0, 2)).toBeNull();
    });
});
