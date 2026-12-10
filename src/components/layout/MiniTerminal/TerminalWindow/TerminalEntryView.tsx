import { useMemo } from 'react';
import type { TerminalEntry } from '@/components/layout/MiniTerminal/types';
import TerminalSegmentView from '@/components/layout/MiniTerminal/TerminalWindow/TerminalSegmentView';
import { promptLabel } from '@/components/layout/MiniTerminal/contents';

/**
 * One transcript block: the command line echoed after the zsh prompt (when one
 * was typed), then its output, line for line as a terminal prints it. Space
 * after each block keeps the next prompt, and the line being typed, clear of
 * the output above it.
 */
export default function TerminalEntryView({
    entry,
    columns,
    onRunCommand,
}: {
    entry: TerminalEntry;
    /** The terminal's current width; the output is laid out to fit it. */
    columns: number;
    onRunCommand: (commandLine: string) => void;
}) {
    const lines = useMemo(() => entry.layoutLines(columns), [entry, columns]);

    return (
        <div className="pb-3">
            {entry.commandLine !== undefined && (
                <p className="text-foreground whitespace-pre-wrap">
                    {`${promptLabel} ${entry.commandLine}`}
                </p>
            )}
            {lines.map((line, lineIndex) => (
                <p
                    key={lineIndex}
                    className="min-h-[1lh] whitespace-pre-wrap"
                >
                    {line.map((segment, segmentIndex) => (
                        <TerminalSegmentView
                            key={segmentIndex}
                            segment={segment}
                            onRunCommand={onRunCommand}
                        />
                    ))}
                </p>
            ))}
        </div>
    );
}
