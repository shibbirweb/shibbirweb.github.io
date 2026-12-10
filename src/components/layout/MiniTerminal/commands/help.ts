import type { TerminalCommand } from '@/components/layout/MiniTerminal/types';
import {
    commandSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';
import { renderTable } from '@/components/layout/MiniTerminal/commands/table';
import { terminalShortcutLabel } from '@/components/layout/MiniTerminal/contents';

export const helpCommand: TerminalCommand = {
    name: 'help',
    usage: 'help',
    description: 'List the commands',
    run: (_args, { commands, columns }) => ({
        lines: [
            ...renderTable({
                headers: ['COMMAND', 'DESCRIPTION'],
                rows: commands.map((command) => [
                    [commandSegment(command.usage, command.name)],
                    [textSegment(command.description)],
                ]),
                maxWidth: columns,
            }),
            [
                textSegment(
                    `Press ${terminalShortcutLabel} to toggle this window, Up/Down to recall commands.`,
                    'muted'
                ),
            ],
        ],
    }),
};
