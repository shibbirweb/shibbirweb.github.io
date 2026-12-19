import type {
    CommandContext,
    TerminalArticle,
    TerminalLine,
    TerminalSegment,
} from '@/components/layout/MiniTerminal/types';

/** A couple of articles in the shape the root layout hands the terminal. */
export const sampleArticles: TerminalArticle[] = [
    {
        title: 'A newer post',
        href: '/articles/a-newer-post',
        date: '2026-11-02',
    },
    {
        title: 'An older post',
        href: '/articles/an-older-post',
        date: '2026-07-13',
    },
];

/** A command context with sensible defaults, overridable per test. */
export function commandContext(
    overrides: Partial<CommandContext> = {}
): CommandContext {
    return {
        articles: sampleArticles,
        theme: 'light',
        pageEffect: 'none',
        prefersReducedMotion: false,
        columns: 200,
        history: [],
        commands: [],
        ...overrides,
    };
}

/** One output line as the plain text a visitor reads. */
export function lineText(line: TerminalLine): string {
    return line.map((segment) => segment.text).join('');
}

/** Every output line as plain text, joined with newlines. */
export function linesText(lines: TerminalLine[]): string {
    return lines.map(lineText).join('\n');
}

/** Every segment of one type across the output, in order. */
export function segmentsOfType<Type extends TerminalSegment['type']>(
    lines: TerminalLine[],
    type: Type
): Extract<TerminalSegment, { type: Type }>[] {
    return lines
        .flat()
        .filter(
            (segment): segment is Extract<TerminalSegment, { type: Type }> =>
                segment.type === type
        );
}

/**
 * The visible text of a link across the output. Tables wrap a link word by
 * word, so its words are joined back up with single spaces.
 */
export function linkTextFor(lines: TerminalLine[], href: string): string {
    return segmentsOfType(lines, 'link')
        .filter((segment) => segment.href === href)
        .map((segment) => segment.text)
        .join(' ');
}
