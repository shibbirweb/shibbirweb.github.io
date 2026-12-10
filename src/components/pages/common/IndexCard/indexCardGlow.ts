import type { CSSProperties } from 'react';

/**
 * The three accent hues of an index card (home page projects, /uses), generated
 * from the card's page-wide position with the golden angle so consecutive cards
 * land far apart on the colour wheel. Driven only by the index, so any card added
 * to a contents.ts gets a fresh, distinct hue automatically. The hues feed the
 * ribbon, the layered washes and the cursor spotlight in IndexCard.module.css.
 */
export function indexCardGlow(index: number): CSSProperties {
    const hue = (index * 137.508) % 360;

    return {
        '--glow-a': `oklch(0.72 0.16 ${hue})`,
        '--glow-b': `oklch(0.72 0.16 ${hue + 40})`,
        '--glow-c': `oklch(0.72 0.16 ${hue + 80})`,
    } as CSSProperties;
}
