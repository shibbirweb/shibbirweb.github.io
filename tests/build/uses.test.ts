import { describe, expect, it } from 'vitest';
import { usesChapters, usesIntro, usesLastUpdated } from '@/app/uses/contents';
import { loadPage } from '@tests/build/helpers';

// The /uses page is static markup: chapters of index cards whose tool tags link
// out. These checks pin what must survive the export.
describe('uses page', () => {
    const document = loadPage('uses.html');
    const main = document.querySelector('main')!;

    it('ships every chapter as a section named by its heading', () => {
        for (const chapter of usesChapters) {
            const region = main.querySelector(`section#${chapter.id}`);
            expect(region).not.toBeNull();
            const heading = region!.querySelector('h2');
            expect(heading?.textContent).toBe(chapter.title);
            expect(region!.getAttribute('aria-labelledby')).toBe(heading?.id);
        }
    });

    it('ships a card heading for every section, in chapter order', () => {
        for (const chapter of usesChapters) {
            const titles = [
                ...main.querySelectorAll(`section#${chapter.id} h3`),
            ].map((heading) => heading.textContent);
            expect(titles).toEqual(
                chapter.sections.map((section) => section.title)
            );
        }
    });

    it('opens every outbound link in a new tab without leaking the opener', () => {
        const externalLinks = [
            ...main.querySelectorAll<HTMLAnchorElement>('a[href^="http"]'),
        ];

        expect(externalLinks.length).toBeGreaterThan(0);
        for (const link of externalLinks) {
            expect(link.getAttribute('href')).toMatch(/^https:\/\//);
            expect(link.getAttribute('target')).toBe('_blank');
            expect(link.getAttribute('rel')).toBe('noopener noreferrer');
            expect(link.getAttribute('aria-label')).toBeTruthy();
        }
    });

    it('shows the last-updated badge and keeps the intro for screen readers', () => {
        expect(main.querySelector('time')?.textContent).toBe(usesLastUpdated);
        const intro = [...main.querySelectorAll('p')].find(
            (paragraph) => paragraph.textContent === usesIntro
        );
        expect(intro?.classList).toContain('sr-only');
    });
});
