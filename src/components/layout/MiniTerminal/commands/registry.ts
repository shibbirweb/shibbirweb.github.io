import type {
    CommandContext,
    CommandResult,
    CommandSummary,
    TerminalCommand,
    TerminalLine,
} from '@/components/layout/MiniTerminal/types';
import { parseCommandLine } from '@/components/layout/MiniTerminal/commands/parseCommandLine';
import {
    commandSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';
import { helpCommand } from '@/components/layout/MiniTerminal/commands/help';
import { aboutCommand } from '@/components/layout/MiniTerminal/commands/about';
import { whoamiCommand } from '@/components/layout/MiniTerminal/commands/whoami';
import { skillsCommand } from '@/components/layout/MiniTerminal/commands/skills';
import { projectsCommand } from '@/components/layout/MiniTerminal/commands/projects';
import { articlesCommand } from '@/components/layout/MiniTerminal/commands/articles';
import { contactCommand } from '@/components/layout/MiniTerminal/commands/contact';
import { gotoCommand } from '@/components/layout/MiniTerminal/commands/goto';
import { resumeCommand } from '@/components/layout/MiniTerminal/commands/resume';
import { themeCommand } from '@/components/layout/MiniTerminal/commands/theme';
import { effectCommand } from '@/components/layout/MiniTerminal/commands/effect';
import {
    clearCommand,
    exitCommand,
    historyCommand,
} from '@/components/layout/MiniTerminal/commands/session';
import { suggestedCommands } from '@/components/layout/MiniTerminal/contents';
import { personGivenName } from '@/config/constants';

/** Every command, in the order `help` lists them. */
export const terminalCommands: TerminalCommand[] = [
    helpCommand,
    aboutCommand,
    skillsCommand,
    projectsCommand,
    articlesCommand,
    contactCommand,
    resumeCommand,
    gotoCommand,
    themeCommand,
    effectCommand,
    historyCommand,
    whoamiCommand,
    clearCommand,
    exitCommand,
];

const commandSummaries: CommandSummary[] = terminalCommands.map(
    ({ name, usage, description }) => ({ name, usage, description })
);

/** The command a typed name runs, matching its name or any alias. */
export function findCommand(name: string): TerminalCommand | undefined {
    return terminalCommands.find(
        (command) => command.name === name || command.aliases?.includes(name)
    );
}

function commandNotFound(name: string): CommandResult {
    return {
        lines: [
            [textSegment(`zsh: command not found: ${name}`, 'error')],
            [
                textSegment('Type '),
                commandSegment('help'),
                textSegment(' to see what I can do.'),
            ],
        ],
    };
}

/** Runs one typed command line and returns what it printed and asked for. */
export function runCommandLine(
    commandLine: string,
    context: Omit<CommandContext, 'commands'>
): CommandResult {
    const { name, args } = parseCommandLine(commandLine);

    if (name === '') {
        return { lines: [] };
    }

    const command = findCommand(name);

    if (command === undefined) {
        return commandNotFound(name);
    }

    return command.run(args, { ...context, commands: commandSummaries });
}

/** The lines the terminal greets a visitor with when a session starts. */
export function welcomeLines(): TerminalLine[] {
    return [
        [
            textSegment(
                `Hi, I am ${personGivenName}. This terminal knows my work.`
            ),
        ],
        [
            textSegment('Type '),
            commandSegment('help'),
            textSegment(' or try one of these:'),
        ],
        suggestedCommands.flatMap((name, index) => [
            ...(index === 0 ? [] : [textSegment(' ')]),
            commandSegment(name),
        ]),
    ];
}
