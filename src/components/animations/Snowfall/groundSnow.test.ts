import { describe, expect, it } from 'vitest';
import { maximumGroundDepthPx } from '@/components/animations/Snowfall/contents';
import {
    addSnowToGround,
    createGroundSnow,
    groundSnowDepthAt,
    resizeGroundSnow,
    settleGroundSnow,
} from '@/components/animations/Snowfall/groundSnow';
import {
    depositSnow,
    pileArea,
} from '@/components/animations/Snowfall/snowPile';

describe('createGroundSnow', () => {
    it('lays one bare, flat column per CSS px of the page', () => {
        const ground = createGroundSnow(1280.4);

        expect(ground.depth).toHaveLength(1280);
        expect(pileArea(ground)).toBe(0);
        expect(Array.from(ground.surface).every((top) => top === 0)).toBe(true);
        expect(ground.maximumDepth).toBe(maximumGroundDepthPx);
    });

    it('keeps at least one column on a page with no width', () => {
        expect(createGroundSnow(0).depth).toHaveLength(1);
    });
});

describe('resizeGroundSnow', () => {
    it('stretches the drifts with the page, keeping their shape', () => {
        const ground = createGroundSnow(100);
        for (let column = 0; column < 100; column++) {
            ground.depth[column] = column / 10;
        }

        const wider = resizeGroundSnow(ground, 200);

        expect(wider.depth).toHaveLength(200);
        expect(wider.depth[100]).toBeCloseTo(ground.depth[50]);
        expect(wider.depth[198]).toBeCloseTo(ground.depth[99]);
        expect(pileArea(wider)).toBeCloseTo(2 * pileArea(ground), 1);
    });

    it('squeezes the drifts onto a narrower page', () => {
        const ground = createGroundSnow(200);
        ground.depth.fill(5);

        const narrower = resizeGroundSnow(ground, 50);

        expect(narrower.depth).toHaveLength(50);
        expect(Array.from(narrower.depth).every((depth) => depth === 5)).toBe(
            true
        );
    });
});

describe('groundSnowDepthAt', () => {
    it('reads the depth under a point, clamped to the page', () => {
        const ground = createGroundSnow(10);
        ground.depth[0] = 1;
        ground.depth[4] = 4;
        ground.depth[9] = 9;

        expect(groundSnowDepthAt(ground, 4.7)).toBe(4);
        expect(groundSnowDepthAt(ground, -20)).toBe(1);
        expect(groundSnowDepthAt(ground, 500)).toBe(9);
    });
});

describe('settleGroundSnow', () => {
    it('spreads a heap into a gentle drift, losing no snow', () => {
        const ground = createGroundSnow(300);
        depositSnow(ground, 150, 4, 20);
        const before = pileArea(ground);

        for (let step = 0; step < 3000; step++) {
            settleGroundSnow(ground);
        }

        expect(pileArea(ground)).toBeCloseTo(before, 1);
        expect(ground.depth[150]).toBeLessThan(20);
        expect(ground.depth[140]).toBeGreaterThan(0);
    });

    it('banks snow against the sides of the page instead of spilling it', () => {
        const ground = createGroundSnow(60);
        depositSnow(ground, 0.5, 4, 30);
        depositSnow(ground, 59.5, 4, 30);
        const before = pileArea(ground);

        for (let step = 0; step < 2000; step++) {
            settleGroundSnow(ground);
        }

        expect(pileArea(ground)).toBeCloseTo(before, 1);
        expect(ground.depth[0]).toBeGreaterThan(ground.depth[30]);
        expect(Array.from(ground.bank).every((banked) => banked === 0)).toBe(
            true
        );
    });

    it('lets no snow drain across a barrier', () => {
        const ground = createGroundSnow(100);
        depositSnow(ground, 45, 4, 20);

        for (let step = 0; step < 2000; step++) {
            settleGroundSnow(ground, 50);
        }

        for (let column = 50; column < 100; column++) {
            expect(ground.depth[column]).toBe(0);
        }
    });
});

describe('addSnowToGround', () => {
    it('spreads the added snow evenly across the width', () => {
        const ground = createGroundSnow(100);

        addSnowToGround(ground, 50, 12, 6);

        expect(pileArea(ground)).toBeCloseTo(12, 4);
        expect(ground.depth[47]).toBeCloseTo(2);
        expect(ground.depth[52]).toBeCloseTo(2);
        expect(ground.depth[46]).toBe(0);
        expect(ground.depth[53]).toBe(0);
    });

    it('never piles the ground past its maximum depth', () => {
        const ground = createGroundSnow(20);

        for (let grain = 0; grain < 100; grain++) {
            addSnowToGround(ground, 10, 50, 2);
        }

        expect(Math.max(...ground.depth)).toBe(maximumGroundDepthPx);
    });

    it('drops the part that falls beyond the page', () => {
        const ground = createGroundSnow(10);

        addSnowToGround(ground, 0, 8, 4);

        expect(pileArea(ground)).toBeCloseTo(4, 4);
    });
});
