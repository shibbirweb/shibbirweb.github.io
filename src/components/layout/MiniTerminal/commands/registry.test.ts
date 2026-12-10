import { describe, expect, it } from 'vitest';
import {
    findCommand,
    runCommandLine,
    terminalCommands,
    welcomeLines,
} from '@/components/layout/MiniTerminal/commands/registry';
import { suggestedCommands } from '@/components/layout/MiniTerminal/contents';
import { personGivenName } from '@/config/constants';
import {
    commandContext,
    linesText,
    segmentsOfType,
} from '@tests/helpers/terminal';

const { articles, theme, columns, history } = commandContext();
const context = { articles, theme, columns, history };

describe('terminal command registry', () => {
    it('gives every command a unique name and alias', () => {
        const names = terminalCommands.flatMap((command) => [
            command.name,
            ...(command.aliases ?? []),
        ]);

        expect(new Set(names).size).toBe(names.length);
    });

    it('describes every command for help', () => {
        for (const command of terminalCommands) {
            expect(command.usage.startsWith(command.name)).toBe(true);
            expect(command.description.length).toBeGreaterThan(0);
        }
    });

    it('finds a command by its name or an alias', () => {
        expect(findCommand('goto')?.name).toBe('goto');
        expect(findCommand('cd')?.name).toBe('goto');
        expect(findCommand('blog')?.name).toBe('articles');
        expect(findCommand('about')?.name).toBe('about');
        expect(findCommand('whoami')?.name).toBe('whoami');
        expect(findCommand('nope')).toBeUndefined();
    });

    it('prints nothing for a blank line', () => {
        expect(runCommandLine('   ', context)).toEqual({ lines: [] });
    });

    it('reports an unknown command and points at help', () => {
        const result = runCommandLine('sudo', context);

        expect(linesText(result.lines)).toContain(
            'zsh: command not found: sudo'
        );
        expect(
            segmentsOfType(result.lines, 'command').map(
                (segment) => segment.commandLine
            )
        ).toEqual(['help']);
        expect(result.effect).toBeUndefined();
    });

    it('runs commands whatever their case', () => {
        expect(linesText(runCommandLine('HELP', context).lines)).toContain(
            'Available commands'
        );
    });

    it('hands help the full command list', () => {
        const helpText = linesText(runCommandLine('help', context).lines);

        for (const command of terminalCommands) {
            expect(helpText).toContain(command.usage);
        }
    });

    it('greets visitors by name', () => {
        expect(linesText(welcomeLines())).toContain(personGivenName);
    });

    it('offers a clickable command for each suggestion', () => {
        const lines = welcomeLines();
        const chips = segmentsOfType(lines, 'command').map(
            (segment) => segment.commandLine
        );

        expect(chips).toEqual(['help', ...suggestedCommands]);
        for (const name of suggestedCommands) {
            expect(findCommand(name)).toBeDefined();
        }
    });
});
