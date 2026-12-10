import type { TerminalCommand } from '@/components/layout/MiniTerminal/types';
import { guestUserName } from '@/components/layout/MiniTerminal/contents';
import {
    commandSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';

/**
 * Answers like a real shell: the visitor is signed in as the guest user. It
 * points at `about` for the person who owns the machine.
 */
export const whoamiCommand: TerminalCommand = {
    name: 'whoami',
    usage: 'whoami',
    description: 'Who you are signed in as',
    run: () => ({
        lines: [
            [textSegment(guestUserName)],
            [
                textSegment('Looking for who runs this machine? Try ', 'muted'),
                commandSegment('about'),
            ],
        ],
    }),
};
