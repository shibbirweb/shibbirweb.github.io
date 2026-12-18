import { describe, expect, it } from 'vitest';
import {
    pointerProximity,
    REACH_BOTTOM,
    REACH_SIDE,
    REACH_TOP,
} from '@/components/layout/Footer/SignatureDither/pointerProximity';

const box = { left: 100, top: 200, right: 900, bottom: 320 };

describe('pointerProximity', () => {
    it('is full anywhere over the glyph box', () => {
        expect(pointerProximity(box, 100, 200)).toBe(1);
        expect(pointerProximity(box, 500, 260)).toBe(1);
        expect(pointerProximity(box, 900, 320)).toBe(1);
    });

    it('fades to nothing at each side of the reach', () => {
        expect(pointerProximity(box, 500, 200 - REACH_TOP)).toBe(0);
        expect(pointerProximity(box, 100 - REACH_SIDE, 260)).toBe(0);
        expect(pointerProximity(box, 900 + REACH_SIDE, 260)).toBe(0);
        expect(pointerProximity(box, 500, 320 + REACH_BOTTOM)).toBe(0);
    });

    it('is partly lit halfway out', () => {
        expect(pointerProximity(box, 500, 200 - REACH_TOP / 2)).toBeCloseTo(
            0.5
        );
    });

    it('reaches farther above than below', () => {
        expect(pointerProximity(box, 500, 200 - 30)).toBeGreaterThan(
            pointerProximity(box, 500, 320 + 30)
        );
    });

    it('rounds the corners of the reach', () => {
        const corner = pointerProximity(
            box,
            100 - REACH_SIDE * 0.8,
            200 - REACH_TOP * 0.8
        );
        expect(corner).toBe(0);
    });
});
