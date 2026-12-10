import { describe, expect, it } from 'vitest';
import { resumeCommand } from '@/components/layout/MiniTerminal/commands/resume';
import { commandContext } from '@tests/helpers/terminal';

describe('resume command', () => {
    it('opens the resume page', () => {
        expect(resumeCommand.run([], commandContext()).effect).toEqual({
            type: 'navigate',
            href: '/resume',
        });
    });

    it('also answers to cv', () => {
        expect(resumeCommand.aliases).toContain('cv');
    });
});
