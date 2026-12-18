// The dither pixel size, in CSS pixels, follows the signature's width (one
// pixel per this many CSS pixels of width), within these bounds: chunky enough
// to read as dither on a wide screen, fine enough that a narrow phone's thin
// strokes still hold several pixels.
export const PIXEL_WIDTH_DIVISOR = 600;
export const MIN_PIXEL_CSS = 1;
export const MAX_PIXEL_CSS = 2.5;

export type DitherGridLayout = {
    // One dither pixel's side, in device pixels (a whole number, so the
    // upscaled grid stays perfectly even).
    pitch: number;
    columns: number;
    rows: number;
    // One dither pixel's side, in CSS pixels.
    cellCss: number;
};

/**
 * Lays the dither grid over a canvas of `backingWidth` x `backingHeight`
 * device pixels showing at `cssWidth` CSS pixels wide.
 */
export function ditherGridLayout(
    backingWidth: number,
    backingHeight: number,
    cssWidth: number,
    pixelRatio: number
): DitherGridLayout {
    const pixelCss = Math.min(
        MAX_PIXEL_CSS,
        Math.max(MIN_PIXEL_CSS, cssWidth / PIXEL_WIDTH_DIVISOR)
    );
    const pitch = Math.max(1, Math.round(pixelCss * pixelRatio));
    return {
        pitch,
        columns: Math.ceil(backingWidth / pitch),
        rows: Math.ceil(backingHeight / pitch),
        cellCss: pitch / pixelRatio,
    };
}
