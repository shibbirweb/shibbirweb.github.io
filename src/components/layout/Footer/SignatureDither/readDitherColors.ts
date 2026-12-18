import type { DitherColor } from '@/components/layout/Footer/SignatureDither/renderDitherPixels';

const FALLBACK_INK: DitherColor = [115, 115, 115];
const FALLBACK_HIGHLIGHT: DitherColor = [212, 212, 212];

/**
 * Resolves any CSS colour string to RGB by painting it into a 1x1 canvas and
 * reading the pixel back, so the stylesheet may use hex, rgb(), oklch() or a
 * named colour alike.
 */
function resolveColor(
    color: string,
    context: CanvasRenderingContext2D | null,
    fallback: DitherColor
): DitherColor {
    if (!context || color === '') {
        return fallback;
    }
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
    return [red, green, blue];
}

/**
 * The dither's two tones, read from the theme-aware `--dither-ink` and
 * `--dither-highlight` custom properties on `canvas`, so theming stays in the
 * stylesheet.
 */
export function readDitherColors(canvas: HTMLCanvasElement): {
    ink: DitherColor;
    highlight: DitherColor;
} {
    const style = getComputedStyle(canvas);
    const swatch = document.createElement('canvas');
    swatch.width = 1;
    swatch.height = 1;
    const context = swatch.getContext('2d', { willReadFrequently: true });
    return {
        ink: resolveColor(
            style.getPropertyValue('--dither-ink').trim(),
            context,
            FALLBACK_INK
        ),
        highlight: resolveColor(
            style.getPropertyValue('--dither-highlight').trim(),
            context,
            FALLBACK_HIGHLIGHT
        ),
    };
}
