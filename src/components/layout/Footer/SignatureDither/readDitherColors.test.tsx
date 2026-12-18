import { afterEach, describe, expect, it, vi } from 'vitest';
import { readDitherColors } from '@/components/layout/Footer/SignatureDither/readDitherColors';

// What the fake swatch canvas "paints" for each colour string.
const PAINTED: Record<string, number[]> = {
    '#112233': [17, 34, 51, 255],
    'rgb(200 210 220)': [200, 210, 220, 255],
};

function stubSwatchContext() {
    const context = {
        fillStyle: '',
        clearRect: vi.fn(),
        fillRect: vi.fn(),
        getImageData: vi.fn(() => ({
            data: new Uint8ClampedArray(PAINTED[context.fillStyle] ?? []),
        })),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
        context as unknown as CanvasRenderingContext2D
    );
    return context;
}

function themedCanvas(ink?: string, highlight?: string) {
    const canvas = document.createElement('canvas');
    if (ink) {
        canvas.style.setProperty('--dither-ink', ink);
    }
    if (highlight) {
        canvas.style.setProperty('--dither-highlight', highlight);
    }
    document.body.append(canvas);
    return canvas;
}

describe('readDitherColors', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('resolves both tones from the theme custom properties', () => {
        stubSwatchContext();

        expect(
            readDitherColors(themedCanvas('#112233', 'rgb(200 210 220)'))
        ).toEqual({ ink: [17, 34, 51], highlight: [200, 210, 220] });
    });

    it('falls back to neutral greys when a tone is not set', () => {
        stubSwatchContext();
        const { ink, highlight } = readDitherColors(themedCanvas());

        expect(ink).toHaveLength(3);
        expect(highlight).toHaveLength(3);
        expect(ink).not.toEqual(highlight);
    });

    it('falls back when the browser cannot paint a swatch', () => {
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
            null
        );

        const { ink } = readDitherColors(themedCanvas('#112233'));
        expect(ink).not.toEqual([17, 34, 51]);
        expect(ink).toHaveLength(3);
    });
});
