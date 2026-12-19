// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    drawInkMask,
    InkMask,
    isInkNear,
    solidInkShape,
} from '@/components/pages/home/HeroArea/HeroName/inkMask';

function blankMask(width: number, height: number): InkMask {
    return { width, height, alpha: new Uint8ClampedArray(width * height) };
}

/**
 * A 10 x 10 mask with ink only in a 2px-wide vertical stroke at x = 4..5,
 * like a letter's stem, and a single faint pixel at (8, 8).
 */
function stemMask(): InkMask {
    const mask = blankMask(10, 10);
    for (let y = 0; y < mask.height; y++) {
        mask.alpha[y * mask.width + 4] = 255;
        mask.alpha[y * mask.width + 5] = 255;
    }
    mask.alpha[8 * mask.width + 8] = 40;
    return mask;
}

/** A 10 x 10 mask with a single ink pixel at (5, 5). */
function dotMask(): InkMask {
    const mask = blankMask(10, 10);
    mask.alpha[5 * mask.width + 5] = 255;
    return mask;
}

describe('isInkNear', () => {
    it('finds ink right under the point', () => {
        expect(isInkNear(stemMask(), 4, 5, 0)).toBe(true);
    });

    it('finds no ink in the empty part of the box', () => {
        expect(isInkNear(stemMask(), 1, 5, 0)).toBe(false);
    });

    it('counts a point within the tolerance of a stroke as on it', () => {
        expect(isInkNear(stemMask(), 2, 5, 2)).toBe(true);
        expect(isInkNear(stemMask(), 1, 5, 2)).toBe(false);
    });

    it('measures the tolerance as a circle, not a square', () => {
        // Two pixels straight across from the dot is within reach; two across
        // and two down is about 2.8px away, outside a 2px circle (though inside
        // a 2px square).
        expect(isInkNear(dotMask(), 7, 5, 2)).toBe(true);
        expect(isInkNear(dotMask(), 7, 7, 2)).toBe(false);
    });

    it('ignores pixels too faint to count as ink', () => {
        expect(isInkNear(stemMask(), 8, 8, 0)).toBe(false);
    });

    it('treats points outside the box as empty', () => {
        expect(isInkNear(stemMask(), -5, 5, 1)).toBe(false);
        expect(isInkNear(stemMask(), 4, 30, 1)).toBe(false);
    });
});

describe('drawInkMask', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    function sizedLetter(character: string, width: number, height: number) {
        const letter = document.createElement('span');
        letter.textContent = character;
        Object.defineProperty(letter, 'offsetWidth', { value: width });
        Object.defineProperty(letter, 'offsetHeight', { value: height });
        return letter;
    }

    it('gives up on a letter that has no size yet', () => {
        expect(drawInkMask(sizedLetter('S', 0, 0))).toBeNull();
    });

    it('gives up when the canvas cannot be drawn on', () => {
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
            null
        );

        expect(drawInkMask(sizedLetter('S', 4, 10))).toBeNull();
    });

    it("draws the letter on its baseline and keeps each pixel's alpha", () => {
        const width = 4;
        const height = 10;
        const pixels = new Uint8ClampedArray(width * height * 4);
        // Ink in the first pixel of the bottom row only.
        pixels[(9 * width + 0) * 4 + 3] = 200;
        const context = {
            font: '',
            textBaseline: '',
            measureText: () => ({
                fontBoundingBoxAscent: 7,
                fontBoundingBoxDescent: 2,
            }),
            fillText: vi.fn(),
            getImageData: () => ({ data: pixels }),
        };
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
            context as unknown as CanvasRenderingContext2D
        );

        const mask = drawInkMask(sizedLetter('b', width, height));

        // Leading is 10 - (7 + 2) = 1, half of it above the ascent: 0.5 + 7.
        expect(context.fillText).toHaveBeenCalledWith('b', 0, 7.5);
        expect(context.textBaseline).toBe('alphabetic');
        expect(mask?.width).toBe(width);
        expect(mask?.height).toBe(height);
        expect(mask?.alpha[9 * width]).toBe(200);
        expect(mask?.alpha[0]).toBe(0);
    });
});

describe('solidInkShape', () => {
    it('is solid wherever the letter has ink, the same size as the mask', () => {
        const shape = solidInkShape(stemMask());

        expect(shape.width).toBe(10);
        expect(shape.height).toBe(10);
        expect(shape.solid).toHaveLength(100);
        for (let y = 0; y < 10; y++) {
            expect(shape.solid[y * 10 + 4]).toBe(1);
            expect(shape.solid[y * 10 + 5]).toBe(1);
            expect(shape.solid[y * 10 + 1]).toBe(0);
        }
    });

    it('leaves pixels too faint to count as ink open, as the pointer does', () => {
        const mask = blankMask(3, 1);
        mask.alpha[0] = 96;
        mask.alpha[1] = 97;
        mask.alpha[2] = 40;

        expect([...solidInkShape(mask).solid]).toEqual([0, 1, 0]);
        expect(solidInkShape(stemMask()).solid[8 * 10 + 8]).toBe(0);
    });
});
