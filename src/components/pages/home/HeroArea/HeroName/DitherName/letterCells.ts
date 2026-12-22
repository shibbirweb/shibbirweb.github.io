import type { InkMask } from '@/components/pages/home/HeroArea/HeroName/inkMask';

export type LetterCell = {
    column: number;
    row: number;
    letterIndex: number;
};

// Alpha above which a sample counts as inside the letter.
const SOLID_ALPHA = 200;
// Where each cell is sampled, as shares of its side.
const SAMPLES = [0.1, 0.5, 0.9];

/**
 * The grid cells lying wholly inside one letter's ink, so a dot painted there
 * never crosses the letter's edge. `left` and `top` place the letter's box on
 * the grid, and `cellSize` is one cell's side, all in CSS pixels like the mask.
 */
export function letterCells(
    mask: InkMask,
    left: number,
    top: number,
    cellSize: number,
    letterIndex: number
): LetterCell[] {
    const isInk = (x: number, y: number) =>
        x >= 0 &&
        y >= 0 &&
        x < mask.width &&
        y < mask.height &&
        mask.alpha[Math.floor(y) * mask.width + Math.floor(x)] > SOLID_ALPHA;

    const cells: LetterCell[] = [];
    const firstColumn = Math.floor(left / cellSize);
    const lastColumn = Math.ceil((left + mask.width) / cellSize);
    const firstRow = Math.floor(top / cellSize);
    const lastRow = Math.ceil((top + mask.height) / cellSize);
    for (let row = firstRow; row < lastRow; row++) {
        for (let column = firstColumn; column < lastColumn; column++) {
            const isInside = SAMPLES.every((down) =>
                SAMPLES.every((across) =>
                    isInk(
                        (column + across) * cellSize - left,
                        (row + down) * cellSize - top
                    )
                )
            );
            if (isInside) {
                cells.push({ column, row, letterIndex });
            }
        }
    }
    return cells;
}
