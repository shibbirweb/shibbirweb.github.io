import type { TerminalSegment } from '@/components/layout/MiniTerminal/types';
import TerminalLink from '@/components/layout/MiniTerminal/TerminalWindow/TerminalLink';
import { toneClassNames } from '@/components/layout/MiniTerminal/TerminalWindow/toneClassNames';

/**
 * One inline piece of output: text, a link, or a command. A command reads as
 * plain terminal text with a dotted underline, and runs when clicked.
 */
export default function TerminalSegmentView({
    segment,
    onRunCommand,
}: {
    segment: TerminalSegment;
    onRunCommand: (commandLine: string) => void;
}) {
    if (segment.type === 'link') {
        return (
            <TerminalLink
                text={segment.text}
                href={segment.href}
            />
        );
    }

    if (segment.type === 'command') {
        return (
            <button
                type="button"
                onClick={() => onRunCommand(segment.commandLine)}
                className="focus-ring hover:bg-foreground/10 cursor-pointer rounded-sm underline decoration-current/50 decoration-dotted underline-offset-[3px] hover:decoration-solid"
            >
                {segment.text}
            </button>
        );
    }

    return <span className={toneClassNames[segment.tone]}>{segment.text}</span>;
}
