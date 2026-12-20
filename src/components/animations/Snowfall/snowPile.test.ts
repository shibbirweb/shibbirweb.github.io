import { describe, expect, it } from 'vitest';
import { snowClumpArea } from '@/components/animations/Snowfall/contents';
import {
    createSnowPile,
    depositSnow,
    hasInk,
    pileArea,
    roundSnowPile,
    settleSnowPile,
    shedSnowPile,
    snowTopY,
    type SnowClump,
    type SnowPile,
} from '@/components/animations/Snowfall/snowPile';

const REPOSE_STEP = 0.3;

/** A pile on a surface whose ink tops are `surfaceTops` (-1 for no ink). */
function pileOn(surfaceTops: number[], maximumDepth = 1000): SnowPile {
    return createSnowPile(Float32Array.from(surfaceTops), maximumDepth);
}

/** A flat letter top `width` columns wide. */
function flatPile(width: number, maximumDepth = 1000): SnowPile {
    return pileOn(new Array<number>(width).fill(40), maximumDepth);
}

function sum(values: ArrayLike<number>): number {
    let total = 0;
    for (let index = 0; index < values.length; index++) {
        total += values[index];
    }
    return total;
}

function clumpsArea(clumps: SnowClump[]): number {
    return clumps.reduce((total, clump) => total + clump.area, 0);
}

/** All the snow there is: lying, waiting in banks, and fallen as clumps. */
function totalSnow(pile: SnowPile, clumps: SnowClump[]): number {
    return pileArea(pile) + sum(pile.bank) + clumpsArea(clumps);
}

/** The snow top's height above a fixed line (larger is higher). */
function snowHeight(pile: SnowPile, column: number): number {
    return -snowTopY(pile, column);
}

describe('createSnowPile', () => {
    it('starts bare', () => {
        const pile = flatPile(10, 12);

        expect(pileArea(pile)).toBe(0);
        expect(sum(pile.bank)).toBe(0);
        expect(pile.maximumDepth).toBe(12);
    });
});

describe('hasInk and snowTopY', () => {
    it('knows which columns have ink for snow to rest on', () => {
        const pile = pileOn([10, -1, 12]);

        expect(hasInk(pile, 0)).toBe(true);
        expect(hasInk(pile, 1)).toBe(false);
        expect(hasInk(pile, 2)).toBe(true);
        expect(hasInk(pile, -1)).toBe(false);
        expect(hasInk(pile, 3)).toBe(false);
    });

    it('puts the snow top above the ink by the snow depth', () => {
        const pile = pileOn([10, 12]);
        pile.depth[0] = 3;

        expect(snowTopY(pile, 0)).toBe(7);
        expect(snowTopY(pile, 1)).toBe(12);
    });
});

describe('depositSnow', () => {
    it('lays a rounded mound, deepest at its centre', () => {
        const pile = flatPile(40);
        depositSnow(pile, 20, 6, 3);

        expect(pile.depth[19]).toBeGreaterThan(pile.depth[16]);
        expect(pile.depth[16]).toBeGreaterThan(pile.depth[14]);
        expect(pile.depth[19]).toBeCloseTo(pile.depth[20]);
        expect(pile.depth[10]).toBe(0);
        expect(pile.depth[30]).toBe(0);
        expect(Math.max(...pile.depth)).toBeLessThanOrEqual(3);
    });

    it('lets snow through where there is no ink', () => {
        const pile = pileOn([40, 40, -1, -1, 40, 40]);
        depositSnow(pile, 3, 3, 2);

        expect(pile.depth[2]).toBe(0);
        expect(pile.depth[3]).toBe(0);
        expect(pile.depth[1]).toBeGreaterThan(0);
        expect(pile.depth[4]).toBeGreaterThan(0);
    });

    it('never piles a column past the maximum depth', () => {
        const pile = flatPile(20, 4);
        for (let flake = 0; flake < 50; flake++) {
            depositSnow(pile, 10, 4, 2);
        }

        expect(Math.max(...pile.depth)).toBe(4);
    });

    it('ignores a mound landing wholly off the surface', () => {
        const pile = flatPile(10);
        depositSnow(pile, -30, 4, 2);
        depositSnow(pile, 60, 4, 2);

        expect(pileArea(pile)).toBe(0);
    });
});

describe('settleSnowPile', () => {
    it('slumps a heap on a flat top to the angle of repose, losing no snow', () => {
        const pile = flatPile(120);
        pile.depth[60] = 12;
        const before = totalSnow(pile, []);

        const clumps: SnowClump[] = [];
        for (let step = 0; step < 4000; step++) {
            clumps.push(...settleSnowPile(pile, REPOSE_STEP, 2, 0));
        }

        expect(totalSnow(pile, clumps)).toBeCloseTo(before, 4);
        expect(pile.depth[60]).toBeLessThan(12);
        for (let column = 1; column < 120; column++) {
            expect(
                Math.abs(
                    snowHeight(pile, column) - snowHeight(pile, column - 1)
                )
            ).toBeLessThanOrEqual(REPOSE_STEP + 0.05);
        }
    });

    it('leaves an even layer alone', () => {
        const pile = flatPile(30);
        pile.depth.fill(1);

        const clumps = settleSnowPile(pile, REPOSE_STEP, 2, 0);

        expect(clumps).toEqual([]);
        expect(Array.from(pile.depth)).toEqual(new Array(30).fill(1));
    });

    it('spills snow piled past the hold off the edge of a letter, losing none', () => {
        const pile = flatPile(10);
        pile.depth.fill(30);
        const before = totalSnow(pile, []);

        const clumps: SnowClump[] = [];
        for (let step = 0; step < 200; step++) {
            clumps.push(...settleSnowPile(pile, REPOSE_STEP, 2, 0));
        }

        expect(pileArea(pile)).toBeLessThan(before);
        expect(clumps.length).toBeGreaterThan(0);
        expect(clumps.some((clump) => clump.direction === -1)).toBe(true);
        expect(clumps.some((clump) => clump.direction === 1)).toBe(true);
        for (const clump of clumps) {
            expect(clump.area).toBeGreaterThanOrEqual(snowClumpArea);
        }
        expect(totalSnow(pile, clumps)).toBeCloseTo(before, 3);
    });

    it('keeps the hold on the rim of a flat top', () => {
        const pile = flatPile(10);
        pile.depth.fill(1.5);

        for (let step = 0; step < 100; step++) {
            settleSnowPile(pile, REPOSE_STEP, 2, 0);
        }

        expect(pile.depth[0]).toBeCloseTo(1.5);
        expect(pile.depth[9]).toBeCloseTo(1.5);
    });

    it('drops snow over a cliff in the letter onto the ledge below', () => {
        // Columns 0 to 4 are the high top; 5 to 9 a ledge 20px lower.
        const pile = pileOn([10, 10, 10, 10, 10, 30, 30, 30, 30, 30]);
        pile.depth[4] = 8;
        const before = totalSnow(pile, []);

        const clumps: SnowClump[] = [];
        for (let step = 0; step < 50; step++) {
            clumps.push(...settleSnowPile(pile, REPOSE_STEP, 1, 0));
        }

        expect(pile.depth[5]).toBeGreaterThan(0);
        expect(totalSnow(pile, clumps)).toBeCloseTo(before, 4);
    });

    it('slides snow downhill on a leaning letter', () => {
        const pile = flatPile(40);
        pile.depth.fill(3);
        const centreOfMass = () => {
            let weighted = 0;
            for (let column = 0; column < 40; column++) {
                weighted += column * pile.depth[column];
            }
            return weighted / pileArea(pile);
        };
        const before = centreOfMass();

        // A positive tilt lowers the right-hand side.
        for (let step = 0; step < 200; step++) {
            settleSnowPile(pile, REPOSE_STEP, 1000, 0.5);
        }

        expect(centreOfMass()).toBeGreaterThan(before + 1);
    });

    it('lets no snow slide across a barrier', () => {
        const pile = flatPile(20);
        pile.depth[4] = 10;

        for (let step = 0; step < 500; step++) {
            settleSnowPile(pile, REPOSE_STEP, 2, 0, 5);
        }

        for (let column = 5; column < 20; column++) {
            expect(pile.depth[column]).toBe(0);
        }
        expect(pile.depth[3]).toBeGreaterThan(0);
        expect(pileArea(pile)).toBeCloseTo(10, 4);
    });
});

/**
 * Expects the same amount of snow, to within the rounding a pile's 32-bit
 * depths gather over thousands of steps (a thousandth of it): none made or
 * lost.
 */
function expectSameSnow(actual: number, expected: number): void {
    expect(Math.abs(actual - expected)).toBeLessThan(expected * 1e-3);
}

describe('settleSnowPile with sticky snow at the rim', () => {
    /** A flat top's snow after settling, with the rim holding `rimCohesion`. */
    function settledCap(rimCohesion: number) {
        const pile = flatPile(20);
        pile.depth.fill(8);
        const before = totalSnow(pile, []);
        const clumps: SnowClump[] = [];
        for (let step = 0; step < 2000; step++) {
            clumps.push(...settleSnowPile(pile, 1.6, 2, 0, null, rimCohesion));
        }
        return { pile, before, clumps };
    }

    it('stands a cap up to its rim like a pillow, where loose snow slopes down to it', () => {
        const sandy = settledCap(0);
        const sticky = settledCap(0.7);

        expect(sandy.pile.depth[0]).toBeCloseTo(2, 1);
        expect(sticky.pile.depth[0]).toBeGreaterThan(sandy.pile.depth[0] + 1);
        expect(sticky.pile.depth[19]).toBeGreaterThan(sandy.pile.depth[19] + 1);
        expect(pileArea(sticky.pile)).toBeGreaterThan(pileArea(sandy.pile));
    });

    it('holds at the rim a share of the snow just inside it, losing none', () => {
        const { pile, before, clumps } = settledCap(0.7);

        expect(pile.depth[0]).toBeGreaterThanOrEqual(
            pile.depth[1] * 0.7 - 0.01
        );
        expectSameSnow(totalSnow(pile, clumps), before);
    });
});

describe('roundSnowPile', () => {
    const CURVATURE = 0.05;

    /** How far a column stands above the average of its neighbours. */
    function bulge(pile: SnowPile, column: number): number {
        return (
            pile.depth[column] -
            (pile.depth[column - 1] + pile.depth[column + 1]) / 2
        );
    }

    it('rounds a pointed heap into a dome, losing no snow', () => {
        const pile = flatPile(41);
        for (let column = 0; column < 41; column++) {
            pile.depth[column] = 20 - Math.abs(column - 20);
        }
        const before = pileArea(pile);

        for (let pass = 0; pass < 20000; pass++) {
            roundSnowPile(pile, CURVATURE, 3);
        }

        expectSameSnow(pileArea(pile), before);
        expect(pile.depth[20]).toBeLessThan(20);
        for (let column = 1; column < 40; column++) {
            expect(bulge(pile, column)).toBeLessThanOrEqual(CURVATURE + 0.01);
        }
        // Still highest in the middle, falling away to either side.
        expect(pile.depth[20]).toBeGreaterThan(pile.depth[10]);
        expect(pile.depth[10]).toBeGreaterThan(pile.depth[2]);
    });

    it('leaves an even layer alone', () => {
        const pile = flatPile(30);
        pile.depth.fill(3);

        roundSnowPile(pile, CURVATURE, 3);

        expect(Array.from(pile.depth)).toEqual(new Array(30).fill(3));
    });

    it('follows the curve of the ink under it, moving only depth', () => {
        // An arch: the ink rises to its crest and falls away again.
        const surfaceTops = Array.from(
            { length: 21 },
            (_, column) => 30 + ((column - 10) * (column - 10)) / 50
        );
        const pile = pileOn(surfaceTops);
        pile.depth.fill(4);

        roundSnowPile(pile, CURVATURE, 3);

        expect(Array.from(pile.depth)).toEqual(new Array(21).fill(4));
    });

    it('does not round a cap into the snow on a ledge below it', () => {
        // Columns 0 to 4 are the high top; 5 to 9 a ledge 20px lower.
        const pile = pileOn([10, 10, 10, 10, 10, 30, 30, 30, 30, 30]);
        pile.depth.fill(0);
        pile.depth[4] = 8;
        pile.depth[3] = 8;

        for (let pass = 0; pass < 100; pass++) {
            roundSnowPile(pile, CURVATURE, 3);
        }

        for (let column = 5; column < 10; column++) {
            expect(pile.depth[column]).toBe(0);
        }
        expect(pileArea(pile)).toBeCloseTo(16, 4);
    });
});

describe('shedSnowPile', () => {
    it('knocks all the snow loose in clumps, losing none', () => {
        const pile = flatPile(40);
        pile.depth.fill(2);

        const clumps = shedSnowPile(pile, 1);

        expect(pileArea(pile)).toBe(0);
        expect(clumps.length).toBeGreaterThan(0);
        for (const clump of clumps) {
            expect(clump.area).toBeGreaterThanOrEqual(snowClumpArea);
            expect(clump.direction).toBe(0);
        }
        expect(clumpsArea(clumps) + sum(pile.bank)).toBeCloseTo(80, 4);
    });

    it('knocks loose only the share asked for', () => {
        const pile = flatPile(40);
        pile.depth.fill(4);

        const clumps = shedSnowPile(pile, 0.25);

        expect(pile.depth[10]).toBeCloseTo(3);
        expect(clumpsArea(clumps) + sum(pile.bank)).toBeCloseTo(40, 4);
    });

    it('empties a column left with a mere dusting', () => {
        const pile = flatPile(4);
        pile.depth.fill(0.05);

        shedSnowPile(pile, 0.1);

        expect(pileArea(pile)).toBe(0);
    });

    it('banks a leftover too small to fall, for the next shake', () => {
        const pile = pileOn([40, 40, -1, 40, 40]);
        pile.depth.fill(0.5);
        pile.depth[2] = 0;

        const firstClumps = shedSnowPile(pile, 1);

        expect(firstClumps).toEqual([]);
        // Each run's loose snow waits at its last column, before the gap.
        expect(pile.bank[1]).toBeCloseTo(1);
        expect(pile.bank[4]).toBeCloseTo(1);
    });
});
