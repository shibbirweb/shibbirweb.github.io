import { describe, expect, it } from 'vitest';
import { indexCardGlow } from '@/components/pages/common/IndexCard/indexCardGlow';

function hueOf(color: unknown): number {
    return Number(String(color).match(/oklch\(0\.72 0\.16 ([\d.]+)\)/)?.[1]);
}

describe('indexCardGlow', () => {
    it('gives three hues, each 40 degrees on from the last', () => {
        const glow = indexCardGlow(3) as Record<string, string>;
        const baseHue = hueOf(glow['--glow-a']);

        expect(hueOf(glow['--glow-b'])).toBeCloseTo(baseHue + 40);
        expect(hueOf(glow['--glow-c'])).toBeCloseTo(baseHue + 80);
    });

    it('spaces consecutive cards by the golden angle', () => {
        const first = hueOf(
            (indexCardGlow(0) as Record<string, string>)['--glow-a']
        );
        const second = hueOf(
            (indexCardGlow(1) as Record<string, string>)['--glow-a']
        );

        expect(first).toBe(0);
        expect(second).toBeCloseTo(137.508);
    });
});
