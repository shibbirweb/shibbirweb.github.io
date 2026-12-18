import { describe, expect, it } from 'vitest';
import {
    ditherGridLayout,
    MAX_PIXEL_CSS,
    MIN_PIXEL_CSS,
} from '@/components/layout/Footer/SignatureDither/ditherGrid';

describe('ditherGridLayout', () => {
    it('sizes the pixels from the width, in whole device pixels', () => {
        // 1200 CSS px wide: 2 CSS px per dither pixel, 4 device px at 2x.
        const layout = ditherGridLayout(2400, 340, 1200, 2);

        expect(layout.pitch).toBe(4);
        expect(layout.cellCss).toBe(2);
        expect(layout.columns).toBe(600);
        expect(layout.rows).toBe(85);
    });

    it('covers the whole canvas, rounding the last row and column up', () => {
        const layout = ditherGridLayout(1201, 171, 1201, 1);

        expect(layout.columns * layout.pitch).toBeGreaterThanOrEqual(1201);
        expect(layout.rows * layout.pitch).toBeGreaterThanOrEqual(171);
    });

    it('keeps a phone fine and a wide screen from going chunky', () => {
        expect(ditherGridLayout(360, 50, 360, 1).cellCss).toBe(MIN_PIXEL_CSS);
        expect(ditherGridLayout(3000, 420, 3000, 1).pitch).toBe(
            Math.round(MAX_PIXEL_CSS)
        );
    });

    it('never makes a pixel smaller than one device pixel', () => {
        expect(ditherGridLayout(100, 20, 100, 0.5).pitch).toBe(1);
    });
});
