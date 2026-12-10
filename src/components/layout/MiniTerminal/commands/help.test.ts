import { describe, expect, it } from 'vitest';
import { helpCommand } from '@/components/layout/MiniTerminal/commands/help';
import { terminalShortcutLabel } from '@/components/layout/MiniTerminal/contents';
import {
    commandContext,
    lineText,
    linesText,
    segmentsOfType,
} from '@tests/helpers/terminal';

const commands = [
    { name: 'help', usage: 'help', description: 'List the commands' },
    {
        name: 'goto',
        usage: 'goto <place>',
        description: 'Jump to a section or page',
    },
];

describe('help command', () => {
    const { lines } = helpCommand.run([], commandContext({ commands }));

    it('lists the commands in a COMMAND / DESCRIPTION table', () => {
        const text = linesText(lines);

        expect(lineText(lines[0]).startsWith('┌')).toBe(true);
        expect(text).toMatch(/│ COMMAND\s+│ DESCRIPTION\s+│/);
        expect(text).toContain('Jump to a section or page');
    });

    it('makes each command runnable by its name', () => {
        expect(
            segmentsOfType(lines, 'command').map((segment) => [
                segment.text,
                segment.commandLine,
            ])
        ).toEqual([
            ['help', 'help'],
            ['goto <place>', 'goto'],
        ]);
    });

    it('mentions the toggle key and history recall', () => {
        const footer = lineText(lines[lines.length - 1]);

        expect(footer).toContain(terminalShortcutLabel);
        expect(footer).toContain('Up/Down');
    });
});
