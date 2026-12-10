import { describe, expect, it } from 'vitest';
import { collectWikiData } from '@/lib/wiki/collectWikiData';
import { renderWikiHome } from '@/lib/wiki/renderWikiHome';

// The wiki's Home page is generated from the portfolio's data on every merge
// to master (scripts/generate-wiki.ts), so it is checked here as generated
// rather than as a committed file: the house rules for the wiki still apply.

// Built from its code point so this file never contains the character itself.
const EM_DASH = String.fromCharCode(0x2014);

describe('generated wiki Home page', () => {
    const page = renderWikiHome(collectWikiData());
    const links = [...page.matchAll(/\]\(([^)\s]+)\)/g)].map(
        (match) => match[1]
    );

    it('stays under 150 lines', () => {
        expect(page.replace(/\n$/, '').split('\n').length).toBeLessThan(150);
    });

    it('never prints an em dash', () => {
        expect(page.includes(EM_DASH)).toBe(false);
    });

    it('links only to absolute https addresses', () => {
        expect(links.length).toBeGreaterThan(0);
        for (const href of links) {
            expect(href).toMatch(/^https:\/\/\S+$/);
        }
    });

    it('has one H1 and only H2/H3 sections', () => {
        const headings = page.match(/^#+ /gm) ?? [];

        expect(headings.filter((heading) => heading === '# ')).toHaveLength(1);
        expect(headings.every((heading) => heading.length <= 4)).toBe(true);
    });
});
