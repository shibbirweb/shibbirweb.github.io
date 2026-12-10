import { describe, expect, it } from 'vitest';
import { themeCommand } from '@/components/layout/MiniTerminal/commands/theme';
import {
    commandContext,
    linesText,
    segmentsOfType,
} from '@tests/helpers/terminal';

describe('theme command', () => {
    it('shows the current theme and the choices without changing it', () => {
        const { lines, effect } = themeCommand.run(
            [],
            commandContext({ theme: 'dark' })
        );

        expect(linesText(lines)).toContain('Current theme: dark');
        expect(
            segmentsOfType(lines, 'command').map(
                (segment) => segment.commandLine
            )
        ).toEqual(['theme light', 'theme dark', 'theme toggle']);
        expect(effect).toBeUndefined();
    });

    it('switches to the named theme, whatever its case', () => {
        expect(themeCommand.run(['DARK'], commandContext()).effect).toEqual({
            type: 'theme',
            theme: 'dark',
        });
        expect(
            themeCommand.run(['light'], commandContext({ theme: 'dark' }))
                .effect
        ).toEqual({ type: 'theme', theme: 'light' });
    });

    it('toggles to the other theme', () => {
        expect(
            themeCommand.run(['toggle'], commandContext({ theme: 'light' }))
                .effect
        ).toEqual({ type: 'theme', theme: 'dark' });
        expect(
            themeCommand.run(['toggle'], commandContext({ theme: 'dark' }))
                .effect
        ).toEqual({ type: 'theme', theme: 'light' });
    });

    it('rejects an unknown theme', () => {
        const { lines, effect } = themeCommand.run(
            ['system'],
            commandContext()
        );

        expect(linesText(lines)).toContain('unknown theme: system');
        expect(effect).toBeUndefined();
    });
});
