import { describe, expect, it } from 'vitest';
import { canvasDrawingSize } from '@/components/animations/Snowfall/canvasDrawingSize';

describe('canvasDrawingSize', () => {
    it('draws at the size of the canvas itself, not counting a scrollbar beside it', () => {
        // A 1920x1080 window on Windows: its 17px scrollbar is not under the
        // canvas.
        const size = canvasDrawingSize(
            {
                canvasWidth: 1903,
                canvasHeight: 1080,
                windowWidth: 1920,
                windowHeight: 1080,
                devicePixelRatio: 1,
            },
            2
        );

        expect(size).toEqual({ width: 1903, height: 1080, pixelRatio: 1 });
    });

    it('matches the window where a scrollbar takes no room, as on a Mac', () => {
        const size = canvasDrawingSize(
            {
                canvasWidth: 1440,
                canvasHeight: 900,
                windowWidth: 1440,
                windowHeight: 900,
                devicePixelRatio: 2,
            },
            2
        );

        expect(size).toEqual({ width: 1440, height: 900, pixelRatio: 2 });
    });

    it('falls back to the window until the canvas is laid out', () => {
        const size = canvasDrawingSize(
            {
                canvasWidth: 0,
                canvasHeight: 0,
                windowWidth: 1280,
                windowHeight: 720,
                devicePixelRatio: 1,
            },
            2
        );

        expect(size.width).toBe(1280);
        expect(size.height).toBe(720);
    });

    it('keeps a fractional pixel density, as at 125% display scaling', () => {
        const size = canvasDrawingSize(
            {
                canvasWidth: 1519,
                canvasHeight: 864,
                windowWidth: 1536,
                windowHeight: 864,
                devicePixelRatio: 1.25,
            },
            2
        );

        expect(size.pixelRatio).toBe(1.25);
    });

    it('caps the pixel density, and treats a missing one as 1', () => {
        const dense = canvasDrawingSize(
            {
                canvasWidth: 400,
                canvasHeight: 800,
                windowWidth: 400,
                windowHeight: 800,
                devicePixelRatio: 3,
            },
            2
        );
        const unknown = canvasDrawingSize(
            {
                canvasWidth: 400,
                canvasHeight: 800,
                windowWidth: 400,
                windowHeight: 800,
                devicePixelRatio: 0,
            },
            2
        );

        expect(dense.pixelRatio).toBe(2);
        expect(unknown.pixelRatio).toBe(1);
    });
});
