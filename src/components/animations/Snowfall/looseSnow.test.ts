import { describe, expect, it } from 'vitest';
import { looseSnowGravity } from '@/components/animations/Snowfall/contents';
import {
    advanceLooseClump,
    clumpRadius,
    type LooseClump,
} from '@/components/animations/Snowfall/looseSnow';

function sampleClump(overrides: Partial<LooseClump> = {}): LooseClump {
    return {
        x: 100,
        y: 100,
        velocityX: 0,
        velocityY: 0,
        radius: 2,
        area: 6,
        opacity: 1,
        drag: 0,
        settles: true,
        ignoredSurfaceId: null,
        graceUntilMs: 0,
        ...overrides,
    };
}

describe('clumpRadius', () => {
    it('is the radius of the round clump holding that much snow', () => {
        expect(clumpRadius(4 * Math.PI)).toBeCloseTo(2);
    });

    it('keeps clumps between a speck and a small ball', () => {
        expect(clumpRadius(0)).toBe(0.8);
        expect(clumpRadius(10000)).toBe(3.2);
    });

    it('grows with the snow it holds', () => {
        expect(clumpRadius(8)).toBeGreaterThan(clumpRadius(4));
    });
});

describe('advanceLooseClump', () => {
    it('falls from rest under gravity, about half g t squared in a second', () => {
        let clump = sampleClump();
        for (let frame = 0; frame < 600; frame++) {
            clump = advanceLooseClump(clump, 1 / 600);
        }

        expect(clump.velocityY).toBeCloseTo(looseSnowGravity, 3);
        expect(clump.y - 100).toBeGreaterThan(looseSnowGravity / 2);
        expect(clump.y - 100).toBeLessThan((looseSnowGravity / 2) * 1.01);
        expect(clump.x).toBe(100);
    });

    it('is slowed by the air', () => {
        const thrown = sampleClump({ velocityX: 100, drag: 2 });

        const moved = advanceLooseClump(thrown, 0.5);

        expect(moved.velocityX).toBeCloseTo(100 * Math.exp(-1));
        expect(moved.x).toBeGreaterThan(100);
    });

    it('keeps the snow it carries', () => {
        const moved = advanceLooseClump(sampleClump({ area: 7.5 }), 0.1);

        expect(moved.area).toBe(7.5);
        expect(moved.settles).toBe(true);
    });
});
