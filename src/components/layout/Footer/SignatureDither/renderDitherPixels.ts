import {
    ambientLevel,
    ditherTone,
    lampFalloff,
    rippleLight,
} from '@/components/layout/Footer/SignatureDither/ditherField';

export type DitherColor = [red: number, green: number, blue: number];

export type DitherLamp = {
    // Centre and reach, in grid cells.
    x: number;
    y: number;
    radius: number;
    // 0 (dark) to 1 (pointer over the letters).
    strength: number;
};

export type DitherRipple = {
    // Centre, ring radius and ring width, in grid cells.
    x: number;
    y: number;
    radius: number;
    width: number;
    strength: number;
};

export type DitherScene = {
    columns: number;
    rows: number;
    // How much of each cell the letters cover, 0..1, row by row.
    coverage: Float32Array;
    // Square Bayer thresholds (see bayerThresholds) and their side length.
    thresholds: Float32Array;
    thresholdSize: number;
    ink: DitherColor;
    highlight: DitherColor;
    // GitHub activity under each column, 0 (empty day) to 1 (busiest).
    activity: Float32Array;
    lamp: DitherLamp;
    ripples: DitherRipple[];
    timeMs: number;
};

// The share of dots the lamp turns to highlight at its centre: about half, so
// the lit letters stay an open dither pattern and never fill in solid.
const LAMP_DENSITY = 0.56;

/**
 * Paints one frame of the dithered signature into `pixels` (RGBA, one pixel
 * per grid cell, as from ImageData). Each cell inside the letters samples the
 * ambient light (set mostly by the GitHub activity of the day under its
 * column) plus the ripples, scaled by how much of it the letters cover (so the
 * edges dither out softly), and is dithered to paper (transparent, letting the
 * solid wordmark beneath show), ink or highlight. The lamp then turns
 * dots of that same pattern to highlight, the ones already inked first, so it
 * brightens the dither instead of laying a second pattern over it.
 * Cells outside the letters always stay transparent, however bright the light.
 */
export function renderDitherPixels(
    pixels: Uint8ClampedArray,
    scene: DitherScene
): void {
    const {
        columns,
        rows,
        coverage,
        thresholds,
        thresholdSize,
        ink,
        highlight,
        activity,
        lamp,
        ripples,
        timeMs,
    } = scene;
    const lampLit = lamp.strength > 0 && lamp.radius > 0;
    const lastColumn = Math.max(1, columns - 1);
    const lastRow = Math.max(1, rows - 1);

    for (let row = 0; row < rows; row++) {
        const down = row / lastRow;
        const thresholdRow = (row % thresholdSize) * thresholdSize;
        const lampDeltaY = row + 0.5 - lamp.y;
        for (let column = 0; column < columns; column++) {
            const index = row * columns + column;
            const offset = index * 4;
            const covered = coverage[index];
            if (covered === 0) {
                pixels[offset + 3] = 0;
                continue;
            }

            const threshold =
                thresholds[thresholdRow + (column % thresholdSize)];
            let lampDot = false;
            if (lampLit) {
                const lampDeltaX = column + 0.5 - lamp.x;
                const lampLight =
                    lampFalloff(
                        lampDeltaX * lampDeltaX + lampDeltaY * lampDeltaY,
                        lamp.radius
                    ) * lamp.strength;
                lampDot = covered * lampLight * LAMP_DENSITY + threshold >= 1;
            }

            let light = 0;
            for (const ripple of ripples) {
                light += rippleLight(
                    Math.hypot(column + 0.5 - ripple.x, row + 0.5 - ripple.y),
                    ripple.radius,
                    ripple.width,
                    ripple.strength
                );
            }

            const level =
                covered *
                (ambientLevel(
                    column / lastColumn,
                    down,
                    timeMs,
                    activity[column]
                ) +
                    light);
            const tone = lampDot ? 2 : ditherTone(level, threshold);
            if (tone === 0) {
                pixels[offset + 3] = 0;
                continue;
            }
            const color = tone === 2 ? highlight : ink;
            pixels[offset] = color[0];
            pixels[offset + 1] = color[1];
            pixels[offset + 2] = color[2];
            pixels[offset + 3] = 255;
        }
    }
}
