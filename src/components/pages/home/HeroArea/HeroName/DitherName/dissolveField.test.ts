import { describe, expect, it } from 'vitest';
import {
    DISSOLVE_PEAK,
    distanceToPath,
    easeDissolve,
    pointerDissolve,
} from '@/components/pages/home/HeroArea/HeroName/DitherName/dissolveField';

describe('distanceToPath', () => {
    const from = { x: 0, y: 0 };
    const to = { x: 10, y: 0 };

    it('measures to the nearest point along the path', () => {
        expect(distanceToPath(5, 3, from, to)).toBeCloseTo(3);
    });

    it('measures to the ends beyond them', () => {
        expect(distanceToPath(-3, 4, from, to)).toBeCloseTo(5);
        expect(distanceToPath(13, 4, from, to)).toBeCloseTo(5);
    });

    it('measures to the point when the pointer has not moved', () => {
        expect(distanceToPath(3, 4, from, from)).toBeCloseTo(5);
    });
});

describe('pointerDissolve', () => {
    it('peaks under the pointer, short of dissolving the letter whole', () => {
        expect(pointerDissolve(0, 100)).toBeCloseTo(DISSOLVE_PEAK);
        expect(DISSOLVE_PEAK).toBeLessThan(0.7);
    });

    it('fades steadily to nothing at the edge of its range', () => {
        let previous = pointerDissolve(0, 100);
        for (let distance = 10; distance <= 90; distance += 10) {
            const level = pointerDissolve(distance, 100);
            expect(level).toBeLessThan(previous);
            previous = level;
        }
        expect(pointerDissolve(100, 100)).toBe(0);
        expect(pointerDissolve(500, 100)).toBe(0);
    });
});

describe('easeDissolve', () => {
    it('dissolves faster than it heals', () => {
        const dissolved = easeDissolve(0, 0.5, 50);
        const healed = 0.5 - easeDissolve(0.5, 0, 50);

        expect(dissolved).toBeGreaterThan(healed * 2);
    });

    it('heals all the way back to solid type', () => {
        let level = DISSOLVE_PEAK;
        for (let elapsedMs = 0; elapsedMs < 3000; elapsedMs += 16) {
            level = easeDissolve(level, 0, 16);
        }

        expect(level).toBe(0);
    });
});
