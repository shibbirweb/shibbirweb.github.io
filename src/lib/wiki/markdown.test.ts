import { describe, expect, it } from 'vitest';
import {
    bareLink,
    joinAsProse,
    markdownLink,
    markdownTable,
} from '@/lib/wiki/markdown';

describe('wiki markdown helpers', () => {
    it('builds an inline link', () => {
        expect(markdownLink('Uses', 'https://shibbir.me/uses')).toBe(
            '[Uses](https://shibbir.me/uses)'
        );
    });

    it('labels a bare link with its URL minus the protocol', () => {
        expect(bareLink('https://shibbir.me/uses')).toBe(
            '[shibbir.me/uses](https://shibbir.me/uses)'
        );
    });

    it('builds a table and escapes pipes in cells', () => {
        expect(markdownTable(['A', 'B'], [['x', 'y | z']])).toEqual([
            '| A | B |',
            '| --- | --- |',
            '| x | y \\| z |',
        ]);
    });

    it('joins words as prose', () => {
        expect(joinAsProse([])).toBe('');
        expect(joinAsProse(['a'])).toBe('a');
        expect(joinAsProse(['a', 'b'])).toBe('a and b');
        expect(joinAsProse(['a', 'b', 'c'])).toBe('a, b and c');
    });
});
