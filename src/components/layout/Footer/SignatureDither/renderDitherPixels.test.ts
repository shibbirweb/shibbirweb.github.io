import { describe, expect, it } from 'vitest';
import { bayerThresholds } from '@/components/layout/Footer/SignatureDither/ditherField';
import {
    type DitherScene,
    renderDitherPixels,
} from '@/components/layout/Footer/SignatureDither/renderDitherPixels';

const COLUMNS = 60;
const ROWS = 40;
const INK: [number, number, number] = [10, 20, 30];
const HIGHLIGHT: [number, number, number] = [200, 210, 220];

function scene(overrides: Partial<DitherScene> = {}): DitherScene {
    return {
        columns: COLUMNS,
        rows: ROWS,
        coverage: new Float32Array(COLUMNS * ROWS).fill(1),
        thresholds: bayerThresholds(8),
        thresholdSize: 8,
        ink: INK,
        highlight: HIGHLIGHT,
        activity: new Float32Array(COLUMNS),
        lamp: { x: 0, y: 0, radius: 0, strength: 0 },
        ripples: [],
        timeMs: 0,
        ...overrides,
    };
}

/** Renders `options` and counts the pixels left bare, inked and highlighted. */
function renderTones(options: Partial<DitherScene>) {
    const pixels = new Uint8ClampedArray(COLUMNS * ROWS * 4);
    renderDitherPixels(pixels, scene(options));
    const tones = { paper: 0, ink: 0, highlight: 0 };
    const toneAt: (0 | 1 | 2)[] = [];
    for (let offset = 0; offset < pixels.length; offset += 4) {
        if (pixels[offset + 3] === 0) {
            tones.paper++;
            toneAt.push(0);
            continue;
        }
        if (pixels[offset] === HIGHLIGHT[0]) {
            tones.highlight++;
            toneAt.push(2);
            continue;
        }
        expect(Array.from(pixels.slice(offset, offset + 4))).toEqual([
            ...INK,
            255,
        ]);
        tones.ink++;
        toneAt.push(1);
    }
    return { ...tones, toneAt };
}

const centredLamp = { x: 30, y: 20, radius: 15, strength: 1 };

describe('renderDitherPixels', () => {
    it('leaves everything bare outside the letters when nothing is lit', () => {
        const tones = renderTones({
            coverage: new Float32Array(COLUMNS * ROWS),
        });

        expect(tones.paper).toBe(COLUMNS * ROWS);
    });

    it('dithers an empty day to sparse ink, never highlight', () => {
        const tones = renderTones({});

        expect(tones.ink).toBeGreaterThan(0);
        expect(tones.paper).toBeGreaterThan(tones.ink);
        expect(tones.highlight).toBe(0);
    });

    it('fills the busiest day with ink and a touch of highlight', () => {
        const tones = renderTones({
            activity: new Float32Array(COLUMNS).fill(1),
        });

        expect(tones.paper).toBe(0);
        expect(tones.ink).toBeGreaterThan(tones.highlight);
        expect(tones.highlight).toBeGreaterThan(0);
    });

    it('draws a busy day denser than a quiet one beside it', () => {
        const activity = new Float32Array(COLUMNS);
        activity.fill(1, COLUMNS / 2);
        const { toneAt } = renderTones({ activity });
        let quietPainted = 0;
        let busyPainted = 0;
        toneAt.forEach((tone, index) => {
            if (tone === 0) {
                return;
            }
            if (index % COLUMNS < COLUMNS / 2) {
                quietPainted++;
                return;
            }
            busyPainted++;
        });

        expect(busyPainted).toBeGreaterThan(quietPainted * 2);
    });

    it('brightens the letters to highlight under the lamp', () => {
        const { toneAt, highlight } = renderTones({ lamp: centredLamp });

        expect(highlight).toBeGreaterThan(0);
        // Beyond the lamp's reach the letters keep their resting dither.
        expect(toneAt[20 * COLUMNS + 2]).not.toBe(2);
    });

    it('keeps the lit letters an open dither, never solid highlight', () => {
        const { highlight } = renderTones({
            // Wide enough that every cell sits near the lamp's centre.
            lamp: { ...centredLamp, radius: 10_000 },
        });
        const highlightShare = highlight / (COLUMNS * ROWS);

        expect(highlightShare).toBeGreaterThan(0.4);
        expect(highlightShare).toBeLessThan(0.7);
    });

    it('brightens dots that are already inked before any bare ones', () => {
        const resting = renderTones({});
        const lit = renderTones({
            lamp: { ...centredLamp, radius: 10_000, strength: 0.1 },
        });

        expect(lit.highlight).toBeGreaterThan(0);
        lit.toneAt.forEach((tone, index) => {
            if (tone === 2) {
                expect(resting.toneAt[index]).toBe(1);
            }
        });
    });

    it('never lights the space outside the letters', () => {
        // Letters on the left half only, with the light centred on their edge.
        const coverage = Float32Array.from(
            { length: COLUMNS * ROWS },
            (_, i) => (i % COLUMNS < COLUMNS / 2 ? 1 : 0)
        );
        const { toneAt, highlight } = renderTones({
            coverage,
            lamp: centredLamp,
            ripples: [{ x: 30, y: 20, radius: 10, width: 3, strength: 0.7 }],
        });

        expect(highlight).toBeGreaterThan(0);
        expect(
            toneAt.every(
                (tone, index) => index % COLUMNS < COLUMNS / 2 || tone === 0
            )
        ).toBe(true);
    });

    it('lights the pixels a ripple ring passes over', () => {
        const resting = renderTones({});
        const rippling = renderTones({
            ripples: [{ x: 30, y: 20, radius: 10, width: 3, strength: 0.7 }],
        });

        expect(resting.highlight).toBe(0);
        expect(rippling.highlight).toBeGreaterThan(0);
        // The ring's centre stays dark: only the ring itself is lit.
        expect(rippling.toneAt[20 * COLUMNS + 30]).not.toBe(2);
    });
});
