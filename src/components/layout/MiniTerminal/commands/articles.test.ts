import { describe, expect, it } from 'vitest';
import {
    articleSearchHref,
    articlesCommand,
} from '@/components/layout/MiniTerminal/commands/articles';
import {
    commandContext,
    linesText,
    linkTextFor,
    sampleArticles,
    segmentsOfType,
} from '@tests/helpers/terminal';

describe('articles command', () => {
    it('lists the latest articles in a DATE / TITLE table of links', () => {
        const { lines, effect } = articlesCommand.run([], commandContext());
        const links = segmentsOfType(lines, 'link');

        expect(linesText(lines)).toMatch(/│ DATE\s+│ TITLE\s+│/);
        for (const article of sampleArticles) {
            expect(linkTextFor(lines, article.href)).toBe(article.title);
            expect(linesText(lines)).toContain(article.date);
        }
        expect(links).toContainEqual({
            type: 'link',
            text: 'all articles',
            href: '/articles',
        });
        expect(effect).toBeUndefined();
    });

    it('says so when nothing is published', () => {
        const { lines } = articlesCommand.run(
            [],
            commandContext({ articles: [] })
        );

        expect(linesText(lines)).toBe('No articles published yet.');
    });

    it('opens the search page for a keyword', () => {
        const result = articlesCommand.run(['git', 'hooks'], commandContext());

        expect(linesText(result.lines)).toContain('"git hooks"');
        expect(result.effect).toEqual({
            type: 'navigate',
            href: '/articles/search?q=git%20hooks',
        });
    });

    it('encodes the keyword into the search URL', () => {
        expect(articleSearchHref('c# & .net')).toBe(
            '/articles/search?q=c%23%20%26%20.net'
        );
    });

    it('also answers to blog', () => {
        expect(articlesCommand.aliases).toContain('blog');
    });
});
