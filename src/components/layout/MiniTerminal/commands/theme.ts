import type { TerminalCommand } from '@/components/layout/MiniTerminal/types';
import type { Theme } from '@/components/layout/ThemeToggle/theme';
import {
    commandSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';

const usageLine = [
    textSegment('Usage: '),
    commandSegment('theme light'),
    textSegment(' '),
    commandSegment('theme dark'),
    textSegment(' '),
    commandSegment('theme toggle'),
];

function oppositeTheme(theme: Theme): Theme {
    return theme === 'dark' ? 'light' : 'dark';
}

/** The theme an argument asks for, or null when it names none. */
function requestedTheme(argument: string, current: Theme): Theme | null {
    if (argument === 'light' || argument === 'dark') {
        return argument;
    }
    if (argument === 'toggle') {
        return oppositeTheme(current);
    }

    return null;
}

export const themeCommand: TerminalCommand = {
    name: 'theme',
    usage: 'theme [light|dark]',
    description: 'Show or switch the theme',
    run: (args, { theme }) => {
        const argument = args[0]?.toLowerCase();

        if (argument === undefined) {
            return {
                lines: [
                    [
                        textSegment('Current theme: '),
                        textSegment(theme, 'accent'),
                    ],
                    usageLine,
                ],
            };
        }

        const next = requestedTheme(argument, theme);

        if (next === null) {
            return {
                lines: [
                    [textSegment(`theme: unknown theme: ${argument}`, 'error')],
                    usageLine,
                ],
            };
        }

        return {
            lines: [
                [textSegment('Theme set to '), textSegment(next, 'accent')],
            ],
            effect: { type: 'theme', theme: next },
        };
    },
};
