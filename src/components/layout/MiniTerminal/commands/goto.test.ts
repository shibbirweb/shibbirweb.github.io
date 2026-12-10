import { describe, expect, it } from 'vitest';
import {
    goto,
    gotoCommand,
} from '@/components/layout/MiniTerminal/commands/goto';
import { gotoTargets } from '@/components/layout/MiniTerminal/contents';
import {
    commandContext,
    linesText,
    segmentsOfType,
} from '@tests/helpers/terminal';

describe('goto command', () => {
    it('opens every named target', () => {
        for (const [name, target] of Object.entries(gotoTargets)) {
            expect(goto(name, 80).effect, name).toEqual({
                type: 'navigate',
                href: target.href,
            });
        }
    });

    it('matches target names whatever their case', () => {
        expect(goto('USES', 80).effect).toEqual({
            type: 'navigate',
            href: '/uses',
        });
    });

    it('treats ~, / and .. as home, the way cd does', () => {
        for (const name of ['~', '/', '..']) {
            expect(goto(name, 80).effect).toEqual({
                type: 'navigate',
                href: '/',
            });
        }
    });

    it('offers every target as a chip when none is given', () => {
        const { lines, effect } = gotoCommand.run([], commandContext());

        expect(effect).toBeUndefined();
        expect(
            segmentsOfType(lines, 'command').map(
                (segment) => segment.commandLine
            )
        ).toEqual(Object.keys(gotoTargets).map((name) => `goto ${name}`));
    });

    it('reports an unknown target without navigating', () => {
        const { lines, effect } = goto('mars', 80);

        expect(linesText(lines)).toContain('no such place: mars');
        expect(effect).toBeUndefined();
    });

    it('also answers to cd and open', () => {
        expect(gotoCommand.aliases).toEqual(['cd', 'open']);
    });
});
