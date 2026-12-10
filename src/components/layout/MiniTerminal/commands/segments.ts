import type {
    TerminalSegment,
    TerminalTone,
} from '@/components/layout/MiniTerminal/types';

export function textSegment(
    text: string,
    tone: TerminalTone = 'default'
): TerminalSegment {
    return { type: 'text', text, tone };
}

export function linkSegment(text: string, href: string): TerminalSegment {
    return { type: 'link', text, href };
}

/** A clickable command; `commandLine` defaults to the label itself. */
export function commandSegment(
    text: string,
    commandLine: string = text
): TerminalSegment {
    return { type: 'command', text, commandLine };
}
