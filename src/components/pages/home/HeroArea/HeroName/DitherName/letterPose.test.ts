import { describe, expect, it } from 'vitest';
import { toRestingPoint } from '@/components/pages/home/HeroArea/HeroName/DitherName/letterPose';

const pivot = { x: 50, y: 80 };

describe('toRestingPoint', () => {
    it('leaves a point alone on a letter at rest', () => {
        const pose = { offsetX: 0, offsetY: 0, rotationRadians: 0 };

        const resting = toRestingPoint({ x: 12, y: 34 }, pose, pivot);

        expect(resting.x).toBeCloseTo(12);
        expect(resting.y).toBeCloseTo(34);
    });

    it('undoes the pull', () => {
        const pose = { offsetX: 30, offsetY: -10, rotationRadians: 0 };

        const resting = toRestingPoint({ x: 42, y: 24 }, pose, pivot);

        expect(resting.x).toBeCloseTo(12);
        expect(resting.y).toBeCloseTo(34);
    });

    it('undoes the lean about the pivot', () => {
        // A quarter turn carries the point 10 right of the pivot to 10 below.
        const pose = {
            offsetX: 5,
            offsetY: 5,
            rotationRadians: Math.PI / 2,
        };

        const resting = toRestingPoint({ x: 55, y: 95 }, pose, pivot);

        expect(resting.x).toBeCloseTo(60);
        expect(resting.y).toBeCloseTo(80);
    });
});
