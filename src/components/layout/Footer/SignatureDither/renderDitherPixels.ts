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

// The lamp's peak light on top of the ambient level: just short of solid
// highlight, so the lit letters keep a trace of texture.
export const LAMP_PEAK = 0.62;
// Outside the letters, the lamp and ripples scatter a few ink dots, this much
// of their strength, so the light seems to spill past the glyphs.
export const SPILL_SHARE = 0.3;
// Spilled dots fade out over this many cells from the canvas edge, so the
// spill never ends on a hard straight line.
export const SPILL_EDGE_CELLS = 10;

function edgeFade(column: number, row: number, columns: number, rows: number) {
    const nearest = Math.min(column, columns - 1 - column, row, rows - 1 - row);
    return Math.min(1, nearest / SPILL_EDGE_CELLS);
}

/**
 * Paints one frame of the dithered signature into `pixels` (RGBA, one pixel
 * per grid cell, as from ImageData). Each cell inside the letters samples the
 * ambient light (set mostly by the GitHub activity of the day under its
 * column) plus the lamp and ripples, scaled by how much of it the letters
 * cover (so the edges dither out softly), and is dithered to paper
 * (transparent, letting the solid wordmark beneath show), ink or highlight.
 * Cells outside the letters only ever take sparse ink dots from the spill.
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
            const covered = coverage[index];

            let light = 0;
            if (lampLit) {
                const lampDeltaX = column + 0.5 - lamp.x;
                light +=
                    lampFalloff(
                        lampDeltaX * lampDeltaX + lampDeltaY * lampDeltaY,
                        lamp.radius
                    ) *
                    lamp.strength *
                    LAMP_PEAK;
            }
            for (const ripple of ripples) {
                light += rippleLight(
                    Math.hypot(column + 0.5 - ripple.x, row + 0.5 - ripple.y),
                    ripple.radius,
                    ripple.width,
                    ripple.strength
                );
            }

            let level = 0;
            if (covered > 0) {
                level +=
                    covered *
                    (ambientLevel(
                        column / lastColumn,
                        down,
                        timeMs,
                        activity[column]
                    ) +
                        light);
            }
            if (covered < 1 && light > 0) {
                level +=
                    (1 - covered) *
                    Math.min(
                        0.49,
                        light *
                            SPILL_SHARE *
                            edgeFade(column, row, columns, rows)
                    );
            }

            const tone = ditherTone(
                level,
                thresholds[thresholdRow + (column % thresholdSize)]
            );
            const offset = index * 4;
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
