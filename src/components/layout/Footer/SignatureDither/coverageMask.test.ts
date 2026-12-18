import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createCoverageMask } from '@/components/layout/Footer/SignatureDither/coverageMask';

// Alpha the fake raster reports per cell of a 3 x 2 grid, row by row.
const ALPHAS = [255, 0, 51, 0, 255, 102];

/** A canvas stand-in whose 2D context records the paint and returns pixels. */
function fakeCanvas({ hasContext = true } = {}) {
    const context = {
        setTransform: vi.fn(),
        fill: vi.fn(),
        getImageData: vi.fn(
            (_x: number, _y: number, width: number, height: number) => {
                const data = new Uint8ClampedArray(width * height * 4);
                ALPHAS.forEach((alpha, index) => {
                    data[index * 4 + 3] = alpha;
                });
                return { data };
            }
        ),
    };
    const canvas = {
        width: 0,
        height: 0,
        getContext: vi.fn(() => (hasContext ? context : null)),
    } as unknown as HTMLCanvasElement;
    return { canvas, context };
}

describe('createCoverageMask', () => {
    beforeEach(() => {
        vi.stubGlobal(
            'Path2D',
            class {
                constructor(public pathData: string) {}
            }
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('rasterises one pixel per dither cell', () => {
        const { canvas } = fakeCanvas();
        createCoverageMask(3, 2, 'M 0 0', 0.5, () => canvas);

        expect(canvas.width).toBe(3);
        expect(canvas.height).toBe(2);
    });

    it('paints the letters once, scaled to cells, with the even-odd rule', () => {
        const { canvas, context } = fakeCanvas();
        createCoverageMask(3, 2, 'M 1 2', 0.25, () => canvas);

        expect(context.setTransform).toHaveBeenCalledWith(
            0.25,
            0,
            0,
            0.25,
            0,
            0
        );
        expect(context.fill).toHaveBeenCalledTimes(1);
        expect(context.fill.mock.calls[0][1]).toBe('evenodd');
        expect(context.getImageData).toHaveBeenCalledTimes(1);
    });

    it('reads each cell as the share of it the letters cover', () => {
        const { canvas } = fakeCanvas();
        const coverage = createCoverageMask(3, 2, 'M 0 0', 1, () => canvas);

        const expected = [1, 0, 0.2, 0, 1, 0.4];
        expect(coverage).toHaveLength(expected.length);
        expected.forEach((share, index) => {
            expect(coverage?.[index]).toBeCloseTo(share);
        });
    });

    it('returns null without a 2D context or without a grid', () => {
        expect(
            createCoverageMask(
                3,
                2,
                'M 0 0',
                1,
                () => fakeCanvas({ hasContext: false }).canvas
            )
        ).toBeNull();
        expect(
            createCoverageMask(0, 2, 'M 0 0', 1, () => fakeCanvas().canvas)
        ).toBeNull();
    });
});
