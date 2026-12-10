import { describe, expect, it } from 'vitest';
import { whoamiCommand } from '@/components/layout/MiniTerminal/commands/whoami';
import { guestUserName } from '@/components/layout/MiniTerminal/contents';
import {
    commandContext,
    lineText,
    segmentsOfType,
} from '@tests/helpers/terminal';

describe('whoami command', () => {
    const { lines, effect } = whoamiCommand.run([], commandContext());

    it('answers with the guest user, as a shell would', () => {
        expect(lineText(lines[0])).toBe(guestUserName);
    });

    it('points at about for the owner of the machine', () => {
        expect(
            segmentsOfType(lines, 'command').map(
                (segment) => segment.commandLine
            )
        ).toEqual(['about']);
        expect(effect).toBeUndefined();
    });
});
