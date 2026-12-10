import type { TerminalCommand } from '@/components/layout/MiniTerminal/types';
import { goto } from '@/components/layout/MiniTerminal/commands/goto';

export const resumeCommand: TerminalCommand = {
    name: 'resume',
    aliases: ['cv'],
    usage: 'resume',
    description: 'Open the resume',
    run: (_args, { columns }) => goto('resume', columns),
};
