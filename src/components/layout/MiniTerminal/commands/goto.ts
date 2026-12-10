import type {
    CommandResult,
    TerminalCommand,
    TerminalLine,
} from '@/components/layout/MiniTerminal/types';
import {
    gotoTargets,
    homeDirectoryAliases,
} from '@/components/layout/MiniTerminal/contents';
import {
    commandSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';
import { renderTable } from '@/components/layout/MiniTerminal/commands/table';

/** Every target in a table: its name (runnable) and the path it opens. */
function targetTable(columns: number): TerminalLine[] {
    return renderTable({
        headers: ['PLACE', 'OPENS'],
        rows: Object.entries(gotoTargets).map(([name, target]) => [
            [commandSegment(name, `goto ${name}`)],
            [textSegment(target.href, 'muted')],
        ]),
        maxWidth: columns,
    });
}

/** Opens a named section or page, or lists the places it knows. */
export function goto(
    targetName: string | undefined,
    columns: number
): CommandResult {
    if (targetName === undefined) {
        return { lines: targetTable(columns) };
    }

    const normalizedName = homeDirectoryAliases.includes(targetName)
        ? 'home'
        : targetName.toLowerCase();
    const target = gotoTargets[normalizedName];

    if (target === undefined) {
        return {
            lines: [
                [textSegment(`goto: no such place: ${targetName}`, 'error')],
                ...targetTable(columns),
            ],
        };
    }

    return {
        lines: [[textSegment(`Opening ${target.label}...`)]],
        effect: { type: 'navigate', href: target.href },
    };
}

export const gotoCommand: TerminalCommand = {
    name: 'goto',
    aliases: ['cd', 'open'],
    usage: 'goto <place>',
    description: 'Jump to a section or page',
    run: (args, { columns }) => goto(args[0], columns),
};
