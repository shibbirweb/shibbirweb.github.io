import { describe, expect, it } from 'vitest';
import { parseCommandLine } from '@/components/layout/MiniTerminal/commands/parseCommandLine';

describe('parseCommandLine', () => {
    it('splits the command name from its arguments', () => {
        expect(parseCommandLine('goto uses')).toEqual({
            name: 'goto',
            args: ['uses'],
        });
    });

    it('lower-cases the name but keeps argument case', () => {
        expect(parseCommandLine('ARTICLES Laravel')).toEqual({
            name: 'articles',
            args: ['Laravel'],
        });
    });

    it('ignores surrounding and repeated whitespace', () => {
        expect(parseCommandLine('   theme    dark  ')).toEqual({
            name: 'theme',
            args: ['dark'],
        });
    });

    it('returns an empty name for a blank line', () => {
        expect(parseCommandLine('   ')).toEqual({ name: '', args: [] });
    });
});
