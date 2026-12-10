import { describe, expect, it } from 'vitest';
import { renderWikiHome, wikiArticleLimit } from '@/lib/wiki/renderWikiHome';
import type { WikiData } from '@/lib/wiki/types';

function wikiData(overrides: Partial<WikiData> = {}): WikiData {
    return {
        name: 'Ada Example',
        title: 'Software Engineer',
        country: 'Bangladesh',
        careerStartYear: 2019,
        description: 'Builds web apps.',
        siteURL: 'https://example.com',
        profiles: [{ label: 'GitHub', href: 'https://github.com/ada' }],
        facets: [{ title: 'Craft', text: 'Simple software.' }],
        experience: [
            {
                company: 'Acme',
                companyURL: 'https://acme.test',
                roles: [
                    {
                        role: 'Senior Engineer',
                        note: 'leading a team',
                        period: 'Oct 2024 - Present',
                        highlights: ['Shipped the thing.'],
                    },
                ],
            },
        ],
        education: [
            { degree: 'B.Sc.', institution: 'Some University', year: '2019' },
        ],
        skillGroups: [{ title: 'Languages', items: ['TypeScript', 'PHP'] }],
        projectGroups: [
            {
                title: 'Packages',
                projects: [
                    {
                        name: 'Tool',
                        href: 'https://github.com/ada/tool',
                        description: 'Does a job.',
                    },
                ],
            },
        ],
        articles: [
            { label: 'A post', href: 'https://example.com/articles/a-post' },
        ],
        articlesURL: 'https://example.com/articles',
        setup: [
            {
                title: 'On the Desk',
                items: [{ title: 'Keyboards', summary: 'Keychron K7' }],
            },
        ],
        usesURL: 'https://example.com/uses',
        sitePages: [
            { label: 'Articles', href: 'https://example.com/articles' },
            { label: 'Uses', href: 'https://example.com/uses' },
        ],
        terminal: { shortcut: 'Ctrl+`', commands: ['about', 'skills'] },
        ...overrides,
    };
}

describe('renderWikiHome', () => {
    const page = renderWikiHome(wikiData());

    it('opens with the name, title, origin and description', () => {
        expect(page.startsWith('# Ada Example\n')).toBe(true);
        expect(page).toContain(
            '> **Software Engineer** from Bangladesh, building software professionally since 2019.'
        );
        expect(page).toContain('> Builds web apps.');
        expect(page).toContain(
            '[Website](https://example.com) · [GitHub](https://github.com/ada)'
        );
    });

    it('sets experience out as a table with highlights per company', () => {
        expect(page).toContain(
            '| Oct 2024 - Present | Senior Engineer (leading a team) | [Acme](https://acme.test) |'
        );
        expect(page).toContain('**Acme**\n\n- Shipped the thing.');
        expect(page).toContain('**Education:** B.Sc., Some University (2019).');
    });

    it('lists skills, projects, articles and setup', () => {
        expect(page).toContain('- **Languages:** TypeScript, PHP');
        expect(page).toContain(
            '- [Tool](https://github.com/ada/tool): Does a job.'
        );
        expect(page).toContain(
            '- [A post](https://example.com/articles/a-post)'
        );
        expect(page).toContain(
            '### On the Desk\n\n- **Keyboards:** Keychron K7'
        );
    });

    it('describes the site, putting the backtick shortcut in a safe code span', () => {
        expect(page).toContain(
            'it has [Articles](https://example.com/articles) and [Uses](https://example.com/uses).'
        );
        expect(page).toContain('or with `` Ctrl+` ``,');
        expect(page).toContain('commands like `about` and `skills`.');
    });

    it('lists only the newest articles and links to the rest', () => {
        const articles = Array.from(
            { length: wikiArticleLimit + 3 },
            (_, index) => ({
                label: `Post ${index}`,
                href: `https://example.com/articles/post-${index}`,
            })
        );
        const longPage = renderWikiHome(wikiData({ articles }));

        expect(longPage).toContain('Post 0');
        expect(longPage).not.toContain(`Post ${wikiArticleLimit}]`);
        expect(longPage).toContain(
            '3 more on [example.com/articles](https://example.com/articles).'
        );
    });

    it('leaves out the writing section when nothing is published', () => {
        expect(renderWikiHome(wikiData({ articles: [] }))).not.toContain(
            '## Writing'
        );
    });

    it('ends with exactly one newline', () => {
        expect(page.endsWith('.\n')).toBe(true);
        expect(page.endsWith('\n\n')).toBe(false);
    });
});
