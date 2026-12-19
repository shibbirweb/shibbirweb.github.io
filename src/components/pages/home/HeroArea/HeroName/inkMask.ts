/**
 * Where a letter actually has ink: one alpha value (0 to 255) per pixel of the
 * letter's box, row by row.
 */
export interface InkMask {
    width: number;
    height: number;
    alpha: Uint8ClampedArray;
}

/** Alpha above which a pixel counts as part of the letter. */
const inkThreshold = 96;

/**
 * Whether there is ink at (x, y) in the mask, or within `tolerancePx` of it,
 * so the pointer does not have to land exactly on a thin stroke. Points
 * outside the mask have no ink.
 */
export function isInkNear(
    mask: InkMask,
    x: number,
    y: number,
    tolerancePx: number
): boolean {
    const centreX = Math.round(x);
    const centreY = Math.round(y);
    for (let offsetY = -tolerancePx; offsetY <= tolerancePx; offsetY++) {
        for (let offsetX = -tolerancePx; offsetX <= tolerancePx; offsetX++) {
            if (offsetX * offsetX + offsetY * offsetY > tolerancePx ** 2) {
                continue;
            }
            const sampleX = centreX + offsetX;
            const sampleY = centreY + offsetY;
            if (
                sampleX < 0 ||
                sampleY < 0 ||
                sampleX >= mask.width ||
                sampleY >= mask.height
            ) {
                continue;
            }
            if (mask.alpha[sampleY * mask.width + sampleX] > inkThreshold) {
                return true;
            }
        }
    }
    return false;
}

/**
 * Draws one letter element's character onto a canvas the size of its box, in
 * its own computed font, at the baseline the browser lays it out on, and
 * returns where the ink fell. The box's height is its line height, and the
 * glyph sits half the leading below the top plus the font's ascent, which is
 * where the canvas draws it too. Browser only; null if the element has no
 * size yet or the canvas is unavailable.
 */
export function drawInkMask(letter: HTMLElement): InkMask | null {
    const width = letter.offsetWidth;
    const height = letter.offsetHeight;
    if (!width || !height) {
        return null;
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) {
        return null;
    }
    const style = getComputedStyle(letter);
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.textBaseline = 'alphabetic';
    const character = letter.textContent ?? '';
    const metrics = context.measureText(character);
    const ascent = metrics.fontBoundingBoxAscent;
    const descent = metrics.fontBoundingBoxDescent;
    const baselineY = (height - (ascent + descent)) / 2 + ascent;
    context.fillText(character, 0, baselineY);

    const pixels = context.getImageData(0, 0, width, height).data;
    const alpha = new Uint8ClampedArray(width * height);
    for (let index = 0; index < alpha.length; index++) {
        alpha[index] = pixels[index * 4 + 3];
    }
    return { width, height, alpha };
}

/**
 * The mask as a solid shape, 1 wherever the letter has ink: the body falling
 * snow collides with.
 */
export function solidInkShape(mask: InkMask): {
    width: number;
    height: number;
    solid: Uint8Array;
} {
    const solid = new Uint8Array(mask.alpha.length);
    for (let index = 0; index < solid.length; index++) {
        solid[index] = mask.alpha[index] > inkThreshold ? 1 : 0;
    }
    return { width: mask.width, height: mask.height, solid };
}
