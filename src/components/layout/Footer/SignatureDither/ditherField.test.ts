import { describe, expect, it } from 'vitest';
import {
    AMBIENT_ACTIVITY_RANGE,
    ambientLevel,
    bayerThresholds,
    ditherTone,
    lampFalloff,
    rippleLight,
} from '@/components/layout/Footer/SignatureDither/ditherField';

describe('bayerThresholds', () => {
    it('builds the classic 2 x 2 matrix as centred thresholds', () => {
        expect(Array.from(bayerThresholds(2))).toEqual([
            0.125, 0.625, 0.875, 0.375,
        ]);
    });

    it('gives every cell of an 8 x 8 matrix its own threshold inside (0, 1)', () => {
        const thresholds = Array.from(bayerThresholds(8));

        expect(thresholds).toHaveLength(64);
        expect(new Set(thresholds).size).toBe(64);
        thresholds.forEach((threshold) => {
            expect(threshold).toBeGreaterThan(0);
            expect(threshold).toBeLessThan(1);
        });
    });

    it('spreads neighbouring thresholds far apart', () => {
        const thresholds = bayerThresholds(8);
        // The first two cells of the first row sit half the range apart.
        expect(Math.abs(thresholds[0] - thresholds[1])).toBeCloseTo(0.5);
    });
});

describe('ambientLevel', () => {
    it('rises with the activity of the day under the pixel', () => {
        const quiet = ambientLevel(0.5, 0.5, 0, 0);
        const busy = ambientLevel(0.5, 0.5, 0, 1);

        expect(busy - quiet).toBeCloseTo(AMBIENT_ACTIVITY_RANGE);
    });

    it('is a little brighter at the top than at the bottom', () => {
        expect(ambientLevel(0, 0, 0, 0.5)).toBeGreaterThan(
            ambientLevel(0, 1, 0, 0.5)
        );
    });

    it('drifts with the sweep clock', () => {
        expect(ambientLevel(0.3, 0.4, 0, 0.5)).not.toBeCloseTo(
            ambientLevel(0.3, 0.4, 1000, 0.5)
        );
    });

    it('rests an empty day well below solid ink', () => {
        for (let across = 0; across <= 1; across += 0.1) {
            expect(ambientLevel(across, 0, 0, 0)).toBeLessThan(0.25);
        }
    });
});

describe('lampFalloff', () => {
    it('is full at the centre and gone at the rim', () => {
        expect(lampFalloff(0, 10)).toBe(1);
        expect(lampFalloff(100, 10)).toBe(0);
        expect(lampFalloff(400, 10)).toBe(0);
    });

    it('falls steadily from the centre outward', () => {
        let previous = 1;
        for (let distance = 1; distance < 10; distance++) {
            const falloff = lampFalloff(distance * distance, 10);
            expect(falloff).toBeLessThan(previous);
            previous = falloff;
        }
    });
});

describe('rippleLight', () => {
    it('peaks on the ring at full strength', () => {
        expect(rippleLight(20, 20, 4, 0.7)).toBeCloseTo(0.7);
    });

    it('softens either side of the ring', () => {
        const onRing = rippleLight(20, 20, 4, 1);
        expect(rippleLight(16, 20, 4, 1)).toBeLessThan(onRing);
        expect(rippleLight(24, 20, 4, 1)).toBeLessThan(onRing);
    });

    it('adds nothing far from the ring', () => {
        expect(rippleLight(0, 40, 4, 1)).toBe(0);
        expect(rippleLight(80, 40, 4, 1)).toBe(0);
    });
});

describe('ditherTone', () => {
    const thresholds = Array.from(bayerThresholds(4));

    it('leaves the paper bare in the dark and fills highlight at full light', () => {
        thresholds.forEach((threshold) => {
            expect(ditherTone(0, threshold)).toBe(0);
            expect(ditherTone(1, threshold)).toBe(2);
            expect(ditherTone(1.4, threshold)).toBe(2);
            expect(ditherTone(-0.2, threshold)).toBe(0);
        });
    });

    it('fills solid ink at half light', () => {
        thresholds.forEach((threshold) => {
            expect(ditherTone(0.5, threshold)).toBe(1);
        });
    });

    it('mixes the two nearest tones in proportion to the light', () => {
        const inked = thresholds.filter(
            (threshold) => ditherTone(0.25, threshold) === 1
        );
        expect(inked).toHaveLength(thresholds.length / 2);
    });
});
