import { describe, expect, it } from 'vitest';
import { letterCells } from '@/components/pages/home/HeroArea/HeroName/DitherName/letterCells';
import type { InkMask } from '@/components/pages/home/HeroArea/HeroName/inkMask';

/** A 10 x 10 letter box with ink in columns `from` up to (not including) `to`. */
function barMask(from: number, to: number): InkMask {
    const alpha = new Uint8ClampedArray(100);
    for (let index = 0; index < alpha.length; index++) {
        const x = index % 10;
        alpha[index] = x >= from && x < to ? 255 : 0;
    }
    return { width: 10, height: 10, alpha };
}

describe('letterCells', () => {
    it('finds the cells inside the ink and tags them with their letter', () => {
        const cells = letterCells(barMask(4, 8), 0, 0, 2, 3);

        expect(new Set(cells.map((cell) => cell.column))).toEqual(
            new Set([2, 3])
        );
        expect(cells).toHaveLength(2 * 5);
        expect(cells.every((cell) => cell.letterIndex === 3)).toBe(true);
    });

    it('leaves out a cell that crosses the edge of the letter', () => {
        // Columns 5 to 8 are ink, so the cell over 4 and 5 is only half in.
        const cells = letterCells(barMask(5, 9), 0, 0, 2, 0);

        expect(new Set(cells.map((cell) => cell.column))).toEqual(new Set([3]));
    });

    it('places the cells where the letter sits on the grid', () => {
        const cells = letterCells(barMask(0, 10), 20, 40, 2, 0);

        expect(Math.min(...cells.map((cell) => cell.column))).toBe(10);
        expect(Math.min(...cells.map((cell) => cell.row))).toBe(20);
        expect(cells).toHaveLength(25);
    });

    it('finds nothing in a letter without ink', () => {
        expect(letterCells(barMask(0, 0), 0, 0, 2, 0)).toEqual([]);
    });
});
