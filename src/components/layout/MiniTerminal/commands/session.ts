import type { TerminalCommand } from '@/components/layout/MiniTerminal/types';
import { textSegment } from '@/components/layout/MiniTerminal/commands/segments';

export const historyCommand: TerminalCommand = {
    name: 'history',
    usage: 'history',
    description: 'Commands run this session',
    run: (_args, { history }) => {
        const width = String(history.length).length;

        return {
            lines: history.map((commandLine, index) => [
                textSegment(`${String(index + 1).padStart(width)}  `, 'muted'),
                textSegment(commandLine),
            ]),
        };
    },
};

export const clearCommand: TerminalCommand = {
    name: 'clear',
    aliases: ['cls'],
    usage: 'clear',
    description: 'Clear the screen',
    run: () => ({ lines: [], effect: { type: 'clear' } }),
};

export const exitCommand: TerminalCommand = {
    name: 'exit',
    usage: 'exit',
    description: 'Close this window',
    run: () => ({ lines: [], effect: { type: 'close' } }),
};
