import { describe, expect, it } from 'vitest';
import {
    isSpringAtRest,
    leanDegrees,
    SpringState,
    stepSpring,
} from '@/components/pages/home/HeroArea/HeroName/spring';

const frameSeconds = 1 / 60;

function released(x: number, y: number): SpringState {
    return { x, y, velocityX: 0, velocityY: 0 };
}

/** Steps a released letter frame by frame until it rests (or a safety limit). */
function settle(state: SpringState, frameLimit = 600) {
    let current = state;
    const offsets: number[] = [current.x];
    for (let frame = 0; frame < frameLimit; frame++) {
        if (isSpringAtRest(current)) {
            return { state: current, offsets, frames: frame };
        }
        current = stepSpring(current, frameSeconds);
        offsets.push(current.x);
    }
    return { state: current, offsets, frames: frameLimit };
}

describe('stepSpring', () => {
    it('pulls a released letter back toward its rest position', () => {
        const next = stepSpring(released(100, -40), frameSeconds);

        expect(Math.abs(next.x)).toBeLessThan(100);
        expect(Math.abs(next.y)).toBeLessThan(40);
        expect(next.velocityX).toBeLessThan(0);
        expect(next.velocityY).toBeGreaterThan(0);
    });

    it('overshoots home and wobbles before it settles', () => {
        const { offsets } = settle(released(120, 0));

        expect(Math.min(...offsets)).toBeLessThan(0);
    });

    it('comes to rest within a couple of seconds', () => {
        const { state, frames } = settle(released(200, 150));

        expect(isSpringAtRest(state)).toBe(true);
        expect(frames).toBeLessThan(150);
    });

    it('leaves a letter at rest where it is', () => {
        expect(stepSpring(released(0, 0), frameSeconds)).toEqual(
            released(0, 0)
        );
    });
});

describe('isSpringAtRest', () => {
    it('is true only when the letter is home and still', () => {
        expect(isSpringAtRest(released(0, 0))).toBe(true);
        expect(isSpringAtRest(released(5, 0))).toBe(false);
        expect(
            isSpringAtRest({ x: 0, y: 0, velocityX: 50, velocityY: 0 })
        ).toBe(false);
    });
});

describe('leanDegrees', () => {
    it('leans a letter the way it is pulled and moving', () => {
        expect(leanDegrees(released(60, 0))).toBeGreaterThan(0);
        expect(leanDegrees(released(-60, 0))).toBeLessThan(0);
        expect(leanDegrees(released(0, 0))).toBe(0);
    });

    it('never tips a letter past 25 degrees', () => {
        expect(
            leanDegrees({ x: 5000, y: 0, velocityX: 9000, velocityY: 0 })
        ).toBe(25);
        expect(
            leanDegrees({ x: -5000, y: 0, velocityX: -9000, velocityY: 0 })
        ).toBe(-25);
    });
});
