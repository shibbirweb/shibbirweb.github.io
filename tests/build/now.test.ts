import { describe, expect, it } from 'vitest';
import { nowMeta, nowQuote, nowSections } from '@/app/now/contents';
import { loadPage } from '@tests/build/helpers';

// The /now page is static markup: two golden columns of index cards (13 and 8
// of 21 grid columns) and a closing quote on the same grid. These checks pin
// what must survive the export.
describe('now page', () => {
    const document = loadPage('now.html');
    const main = document.querySelector('main')!;

    function columnTitles(column: Element | null) {
        return [...(column?.querySelectorAll('h2') ?? [])].map(
            (heading) => heading.textContent
        );
    }

    it('ships the cards in a 13-column and an 8-column list', () => {
        const major = main.querySelector('ul.lg\\:col-span-13');
        const minor = main.querySelector('ul.lg\\:col-span-8');
        expect(major?.parentElement?.classList).toContain('lg:grid-cols-21');
        expect(minor?.parentElement).toBe(major?.parentElement);

        expect(columnTitles(major)).toEqual(
            nowSections
                .filter((section) => section.column === 'major')
                .map((section) => section.title)
        );
        expect(columnTitles(minor)).toEqual(
            nowSections
                .filter((section) => section.column === 'minor')
                .map((section) => section.title)
        );
    });

    it('ships the quote on the golden grid', () => {
        const quote = main.querySelector('blockquote');
        expect(quote?.textContent).toBe(nowQuote);
        expect(quote?.classList).toContain('lg:col-span-13');
    });

    it('shows the last-updated badge and keeps the intro for screen readers', () => {
        expect(main.querySelector('time')?.textContent).toBe(
            nowMeta.lastUpdated
        );
        const intro = [...main.querySelectorAll('p')].find(
            (paragraph) => paragraph.textContent === nowMeta.subtitle
        );
        expect(intro?.classList).toContain('sr-only');
    });
});
