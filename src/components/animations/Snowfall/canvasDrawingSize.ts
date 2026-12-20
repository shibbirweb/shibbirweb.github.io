/** The snow canvas's drawing size: its CSS size and how sharply it is drawn. */
export interface CanvasDrawingSize {
    /** CSS px: the size the snow is laid out and simulated in. */
    width: number;
    height: number;
    /** Canvas pixels per CSS px. */
    pixelRatio: number;
}

/** What `canvasDrawingSize` measures from: the canvas, the window, the screen. */
export interface CanvasMeasurements {
    /** The canvas's own CSS box (0 before it is laid out). */
    canvasWidth: number;
    canvasHeight: number;
    /** The window's size, scrollbars included. */
    windowWidth: number;
    windowHeight: number;
    devicePixelRatio: number;
}

/**
 * How big to draw the snow canvas: as big as its own CSS box, not the
 * window. A scrollbar that takes up room (as on Windows) is counted in the
 * window's width but is not under the canvas; a drawing that much wider than
 * the canvas would be squeezed into it, shifting every flake and cap of snow
 * toward the left, off the letters it lies on. The window's size is used only
 * until the canvas is laid out. Pixel density is capped at
 * `maximumPixelRatio`: sharp enough on a retina screen, as more only costs
 * fill rate.
 */
export function canvasDrawingSize(
    measurements: CanvasMeasurements,
    maximumPixelRatio: number
): CanvasDrawingSize {
    return {
        width: measurements.canvasWidth || measurements.windowWidth,
        height: measurements.canvasHeight || measurements.windowHeight,
        pixelRatio: Math.min(
            measurements.devicePixelRatio || 1,
            maximumPixelRatio
        ),
    };
}
