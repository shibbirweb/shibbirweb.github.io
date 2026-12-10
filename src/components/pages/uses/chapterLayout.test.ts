import { describe, expect, it } from 'vitest';
import GithubIcon from '@/components/icons/github';
import { chapterPlacements } from '@/components/pages/uses/chapterLayout';
import type {
    UsesCardSize,
    UsesSectionData,
} from '@/components/pages/uses/types';

/** Sections that differ only in size, enough to drive the layout. */
function sections(...sizes: (UsesCardSize | undefined)[]): UsesSectionData[] {
    return sizes.map((size, index) => ({
        title: `Section ${index + 1}`,
        category: 'Category',
        Icon: GithubIcon,
        size,
        blocks: [{ kind: 'text', text: 'Body.' }],
    }));
}

describe('chapterPlacements', () => {
    it('pairs a wide card with the compact card after it in the golden ratio', () => {
        expect(chapterPlacements(sections('wide', undefined))).toEqual([
            'major',
            'minor',
        ]);
    });

    it('fills rows of three compact cards', () => {
        expect(
            chapterPlacements(sections(undefined, undefined, undefined))
        ).toEqual(['third', 'third', 'third']);
    });

    it('gives a full card its own row', () => {
        expect(chapterPlacements(sections('wide', undefined, 'full'))).toEqual([
            'major',
            'minor',
            'full',
        ]);
    });

    it('lays out the desk chapter: a golden pair, then a row of three', () => {
        expect(
            chapterPlacements(
                sections('wide', undefined, undefined, undefined, undefined)
            )
        ).toEqual(['major', 'minor', 'third', 'third', 'third']);
    });

    it('sets a leftover pair of compact cards as a golden pair', () => {
        expect(
            chapterPlacements(
                sections(undefined, undefined, undefined, undefined, undefined)
            )
        ).toEqual(['third', 'third', 'third', 'major', 'minor']);
    });

    it('spans a lone compact card the full width, so no row ends in a gap', () => {
        expect(
            chapterPlacements(
                sections(undefined, undefined, undefined, undefined)
            )
        ).toEqual(['third', 'third', 'third', 'full']);
    });

    it('spans a wide card with no compact partner the full width', () => {
        expect(chapterPlacements(sections('wide'))).toEqual(['full']);
        expect(chapterPlacements(sections('wide', 'full'))).toEqual([
            'full',
            'full',
        ]);
        expect(chapterPlacements(sections('wide', 'wide'))).toEqual([
            'full',
            'full',
        ]);
    });

    it('returns no placements for an empty chapter', () => {
        expect(chapterPlacements([])).toEqual([]);
    });
});
