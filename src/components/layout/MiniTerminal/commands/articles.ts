import type {
    CommandResult,
    TerminalArticle,
    TerminalCommand,
} from '@/components/layout/MiniTerminal/types';
import {
    linkSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';
import { renderTable } from '@/components/layout/MiniTerminal/commands/table';

/** The search results page URL for a keyword. */
export function articleSearchHref(query: string): string {
    return `/articles/search?q=${encodeURIComponent(query)}`;
}

function latestArticles(
    articles: TerminalArticle[],
    columns: number
): CommandResult {
    if (articles.length === 0) {
        return {
            lines: [[textSegment('No articles published yet.', 'muted')]],
        };
    }

    return {
        lines: [
            ...renderTable({
                headers: ['DATE', 'TITLE'],
                rows: articles.map((article) => [
                    [textSegment(article.date, 'muted')],
                    [linkSegment(article.title, article.href)],
                ]),
                maxWidth: columns,
            }),
            [
                textSegment('Search with '),
                textSegment('articles <keyword>', 'accent'),
                textSegment(', or browse '),
                linkSegment('all articles', '/articles'),
                textSegment('.'),
            ],
        ],
    };
}

export const articlesCommand: TerminalCommand = {
    name: 'articles',
    aliases: ['blog'],
    usage: 'articles [keyword]',
    description: 'Latest posts, or search them',
    run: (args, { articles, columns }) => {
        const query = args.join(' ');

        if (query === '') {
            return latestArticles(articles, columns);
        }

        return {
            lines: [[textSegment(`Searching articles for "${query}"...`)]],
            effect: { type: 'navigate', href: articleSearchHref(query) },
        };
    },
};
