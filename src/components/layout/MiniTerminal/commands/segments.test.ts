import { describe, expect, it } from 'vitest';
import {
    commandSegment,
    linkSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';

describe('terminal segments', () => {
    it('builds text with the default tone unless one is given', () => {
        expect(textSegment('hi')).toEqual({
            type: 'text',
            text: 'hi',
            tone: 'default',
        });
        expect(textSegment('oops', 'error')).toEqual({
            type: 'text',
            text: 'oops',
            tone: 'error',
        });
    });

    it('builds a link', () => {
        expect(linkSegment('Uses', '/uses')).toEqual({
            type: 'link',
            text: 'Uses',
            href: '/uses',
        });
    });

    it('runs its own label unless a command line is given', () => {
        expect(commandSegment('help')).toEqual({
            type: 'command',
            text: 'help',
            commandLine: 'help',
        });
        expect(commandSegment('about', 'goto about')).toEqual({
            type: 'command',
            text: 'about',
            commandLine: 'goto about',
        });
    });
});
