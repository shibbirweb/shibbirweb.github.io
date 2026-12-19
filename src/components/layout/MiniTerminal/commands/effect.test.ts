import { describe, expect, it } from 'vitest';
import { effectCommand } from '@/components/layout/MiniTerminal/commands/effect';
import { findCommand } from '@/components/layout/MiniTerminal/commands/registry';
import {
    commandContext,
    linesText,
    segmentsOfType,
} from '@tests/helpers/terminal';

const REDUCED_MOTION_NOTE = 'asks for reduced motion';

describe('effect command', () => {
    it('is registered, with effects as an alias', () => {
        expect(findCommand('effect')).toBe(effectCommand);
        expect(findCommand('effects')).toBe(effectCommand);
    });

    it('shows the current effect and every choice without changing it', () => {
        const { lines, effect } = effectCommand.run(
            [],
            commandContext({ pageEffect: 'winter' })
        );

        expect(linesText(lines)).toContain('Current effect: winter');
        expect(
            segmentsOfType(lines, 'command').map(
                (segment) => segment.commandLine
            )
        ).toEqual(['effect winter', 'effect none']);
        expect(linesText(lines)).toContain('snow falls and settles');
        expect(linesText(lines)).not.toContain(REDUCED_MOTION_NOTE);
        expect(effect).toBeUndefined();
    });

    it('reports none, and why, when the device asks for reduced motion', () => {
        const { lines, effect } = effectCommand.run(
            [],
            commandContext({ pageEffect: 'winter', prefersReducedMotion: true })
        );

        expect(linesText(lines)).toContain('Current effect: none');
        expect(linesText(lines)).toContain(REDUCED_MOTION_NOTE);
        expect(effect).toBeUndefined();
    });

    it('switches to the named effect, whatever its case', () => {
        const winter = effectCommand.run(['WINTER'], commandContext());

        expect(linesText(winter.lines)).toContain('Effect set to winter');
        expect(winter.effect).toEqual({
            type: 'pageEffect',
            pageEffect: 'winter',
        });
        expect(
            effectCommand.run(
                ['none'],
                commandContext({ pageEffect: 'winter' })
            ).effect
        ).toEqual({ type: 'pageEffect', pageEffect: 'none' });
    });

    it('switches nothing on when the device asks for reduced motion', () => {
        const { lines, effect } = effectCommand.run(
            ['winter'],
            commandContext({ prefersReducedMotion: true })
        );

        expect(linesText(lines)).toContain(REDUCED_MOTION_NOTE);
        expect(effect).toBeUndefined();
    });

    it('still turns effects off when the device asks for reduced motion', () => {
        const { effect } = effectCommand.run(
            ['none'],
            commandContext({ prefersReducedMotion: true })
        );

        expect(effect).toEqual({ type: 'pageEffect', pageEffect: 'none' });
    });

    it('rejects an unknown effect and shows how to use it', () => {
        const { lines, effect } = effectCommand.run(
            ['summer'],
            commandContext()
        );

        expect(linesText(lines)).toContain('effect: unknown effect: summer');
        expect(
            segmentsOfType(lines, 'command').map(
                (segment) => segment.commandLine
            )
        ).toEqual(['effect winter', 'effect none']);
        expect(effect).toBeUndefined();
    });

    it('documents its choices in its usage', () => {
        expect(effectCommand.usage).toBe('effect [winter|none]');
    });
});
