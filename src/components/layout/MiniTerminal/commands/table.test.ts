import { describe, expect, it } from 'vitest';
import {
    columnWidths,
    renderTable,
    wrapCell,
} from '@/components/layout/MiniTerminal/commands/table';
import {
    commandSegment,
    linkSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';
import { lineText, linkTextFor } from '@tests/helpers/terminal';

describe('wrapCell', () => {
    it('wraps text between whole words', () => {
        expect(
            wrapCell([textSegment('one two three four')], 9).map((line) =>
                line.map((segment) => segment.text).join('')
            )
        ).toEqual(['one two', 'three', 'four']);
    });

    it('keeps each wrapped word of a link linked', () => {
        const lines = wrapCell([linkSegment('Flow Trace', '/flow')], 5);

        expect(lines).toEqual([
            [linkSegment('Flow', '/flow')],
            [linkSegment('Trace', '/flow')],
        ]);
    });

    it('keeps a command whole so it stays runnable', () => {
        const lines = wrapCell([commandSegment('goto <place>', 'goto')], 20);

        expect(lines).toEqual([[commandSegment('goto <place>', 'goto')]]);
    });

    it('cuts a word that cannot fit at all, with an ellipsis', () => {
        expect(wrapCell([textSegment('Infrastructure')], 6)).toEqual([
            [textSegment('Infra…')],
        ]);
    });
});

describe('columnWidths', () => {
    const cells = (...texts: string[]) =>
        texts.map((text) => [textSegment(text)]);

    it('uses each column’s widest cell when the table fits', () => {
        expect(columnWidths([cells('a', 'abc'), cells('abcdef')], 80)).toEqual([
            3, 6,
        ]);
    });

    it('narrows the column with the most room above its longest word first', () => {
        // The first column cannot go below "articles" (8); the second can
        // wrap down to "section" (7).
        const widths = columnWidths(
            [cells('articles [x]'), cells('Jump to a section or page')],
            30
        );

        expect(widths).toEqual([12, 11]);
        expect(widths.reduce((sum, width) => sum + width, 0) + 7).toBe(30);
    });

    it('cuts words only once every column is down to its longest word', () => {
        const widths = columnWidths([cells('Infrastructure'), cells('x')], 14);

        expect(widths[0]).toBeLessThan('Infrastructure'.length);
    });
});

describe('renderTable', () => {
    const table = renderTable({
        headers: ['NAME', 'TYPE'],
        rows: [
            [[linkSegment('SendMock', '/sendmock')], [textSegment('Server')]],
            [[textSegment('Nibtree')], [textSegment('Git Client')]],
        ],
        maxWidth: 80,
    });
    const text = table.map(lineText);

    it('draws a box with a header rule and a rule between rows', () => {
        expect(text).toEqual([
            '┌──────────┬────────────┐',
            '│ NAME     │ TYPE       │',
            '├──────────┼────────────┤',
            '│ SendMock │ Server     │',
            '├──────────┼────────────┤',
            '│ Nibtree  │ Git Client │',
            '└──────────┴────────────┘',
        ]);
    });

    it('keeps links inside cells', () => {
        expect(linkTextFor(table, '/sendmock')).toBe('SendMock');
    });

    it('never draws wider than the terminal', () => {
        const narrow = renderTable({
            headers: ['AREA', 'SKILLS'],
            rows: [
                [
                    [textSegment('Frontend')],
                    [
                        textSegment(
                            'React, Next.js, Vue.js, Nuxt.js, Tailwind CSS'
                        ),
                    ],
                ],
            ],
            maxWidth: 30,
        });

        for (const line of narrow) {
            expect(lineText(line).length).toBeLessThanOrEqual(30);
        }
    });

    it('draws a headerless table without a header rule', () => {
        const plain = renderTable({
            rows: [[[textSegment('Role')], [textSegment('Engineer')]]],
            maxWidth: 80,
        }).map(lineText);

        expect(plain).toEqual([
            '┌──────┬──────────┐',
            '│ Role │ Engineer │',
            '└──────┴──────────┘',
        ]);
    });
});
