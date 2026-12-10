import { describe, expect, it } from 'vitest';
import type { UsesBlockData } from '@/components/pages/uses/types';
import { blockSpanClassName } from '@/components/pages/uses/usesBlockLayout';

const specs: UsesBlockData = {
    kind: 'specs',
    label: 'Server',
    specs: [{ label: 'CPU', value: '8-core' }],
};
const gear: UsesBlockData = {
    kind: 'gear',
    gear: [{ name: 'Keyboard', description: 'Quiet.' }],
};
const text: UsesBlockData = { kind: 'text', text: 'Body.' };

function tags(label: string): UsesBlockData {
    return { kind: 'tags', label, tags: ['One'] };
}

const fullSpan = 'col-span-full';
const unpairedSpan = '@lg:col-span-full @3xl:col-span-1';

describe('blockSpanClassName', () => {
    it("spans a card's only block across the whole grid", () => {
        expect(blockSpanClassName([tags('Tools')], 0)).toBe(fullSpan);
    });

    it('spans spec sheets, gear notes, and text across the whole grid', () => {
        const blocks = [specs, gear, text, tags('A'), tags('B')];

        expect(blockSpanClassName(blocks, 0)).toBe(fullSpan);
        expect(blockSpanClassName(blocks, 1)).toBe(fullSpan);
        expect(blockSpanClassName(blocks, 2)).toBe(fullSpan);
    });

    it('lets paired tag rows share the columns', () => {
        const blocks = [tags('A'), tags('B'), tags('C'), tags('D')];

        for (const index of [0, 1, 2, 3]) {
            expect(blockSpanClassName(blocks, index)).toBeUndefined();
        }
    });

    it('spans the last tag row of an odd run in a two-column grid only', () => {
        const blocks = [tags('A'), tags('B'), tags('C')];

        expect(blockSpanClassName(blocks, 0)).toBeUndefined();
        expect(blockSpanClassName(blocks, 1)).toBeUndefined();
        expect(blockSpanClassName(blocks, 2)).toBe(unpairedSpan);
    });

    it('counts tag runs separately on each side of a spec sheet', () => {
        // Home Lab: a spec sheet, then one tag row with nothing beside it.
        expect(blockSpanClassName([specs, tags('Services')], 1)).toBe(
            unpairedSpan
        );
        // A pair before the sheet stays paired; the lone row after it spans.
        const blocks = [tags('A'), tags('B'), specs, tags('C')];
        expect(blockSpanClassName(blocks, 0)).toBeUndefined();
        expect(blockSpanClassName(blocks, 1)).toBeUndefined();
        expect(blockSpanClassName(blocks, 3)).toBe(unpairedSpan);
    });
});
