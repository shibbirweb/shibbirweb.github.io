/**
 * Rasterises the wordmark into one value per dither cell: how much of that cell
 * the letters cover, 0..1. The path is painted once into an off-screen canvas
 * with one pixel per cell (the browser's anti-aliasing supplies the partial
 * coverage at the edges) and read back in a single getImageData call.
 * `scale` maps path (viewBox) units to cells. Returns null when no 2D context
 * is available.
 */
export function createCoverageMask(
    columns: number,
    rows: number,
    pathData: string,
    scale: number,
    createCanvas: () => HTMLCanvasElement = () =>
        document.createElement('canvas')
): Float32Array | null {
    if (columns === 0 || rows === 0) {
        return null;
    }
    const mask = createCanvas();
    mask.width = columns;
    mask.height = rows;
    const context = mask.getContext('2d', { willReadFrequently: true });
    if (!context) {
        return null;
    }
    context.setTransform(scale, 0, 0, scale, 0, 0);
    // The wordmark uses the even-odd rule, so the holes in B, R, A and D stay
    // empty.
    context.fill(new Path2D(pathData), 'evenodd');
    const { data } = context.getImageData(0, 0, columns, rows);
    const coverage = new Float32Array(columns * rows);
    for (let index = 0; index < coverage.length; index++) {
        coverage[index] = data[index * 4 + 3] / 255;
    }
    return coverage;
}
