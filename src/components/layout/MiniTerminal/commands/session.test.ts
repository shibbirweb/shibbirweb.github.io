import { describe, expect, it } from 'vitest';
import {
    clearCommand,
    exitCommand,
    historyCommand,
} from '@/components/layout/MiniTerminal/commands/session';
import { commandContext, lineText } from '@tests/helpers/terminal';

describe('history command', () => {
    it('numbers each command line, right-aligned', () => {
        const history = Array.from(
            { length: 10 },
            (_, index) => `cmd${index + 1}`
        );
        const { lines } = historyCommand.run([], commandContext({ history }));

        expect(lines.map(lineText)).toHaveLength(10);
        expect(lineText(lines[0])).toBe(' 1  cmd1');
        expect(lineText(lines[9])).toBe('10  cmd10');
    });
});

describe('clear command', () => {
    it('prints nothing and asks the terminal to clear', () => {
        expect(clearCommand.run([], commandContext())).toEqual({
            lines: [],
            effect: { type: 'clear' },
        });
        expect(clearCommand.aliases).toContain('cls');
    });
});

describe('exit command', () => {
    it('prints nothing and asks the terminal to close', () => {
        expect(exitCommand.run([], commandContext())).toEqual({
            lines: [],
            effect: { type: 'close' },
        });
    });
});
