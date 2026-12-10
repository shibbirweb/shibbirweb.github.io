import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TerminalEntryView from '@/components/layout/MiniTerminal/TerminalWindow/TerminalEntryView';
import { textSegment } from '@/components/layout/MiniTerminal/commands/segments';
import { promptLabel } from '@/components/layout/MiniTerminal/contents';

describe('TerminalEntryView', () => {
    it('echoes the command line after the prompt, then its output', () => {
        render(
            <TerminalEntryView
                entry={{
                    id: 1,
                    commandLine: 'whoami',
                    layoutLines: () => [[textSegment('guest')]],
                }}
                columns={56}
                onRunCommand={() => {}}
            />
        );

        expect(screen.getByText(`${promptLabel} whoami`)).toBeInTheDocument();
        expect(screen.getByText('guest')).toBeInTheDocument();
    });

    it('prints no prompt for output nobody typed (the welcome)', () => {
        render(
            <TerminalEntryView
                entry={{ id: 0, layoutLines: () => [[textSegment('Hi')]] }}
                columns={56}
                onRunCommand={() => {}}
            />
        );

        expect(screen.queryByText(new RegExp(promptLabel))).toBeNull();
    });

    it('lays the output out again when the width changes', () => {
        const layoutLines = vi.fn((columns: number) => [
            [textSegment(`width ${columns}`)],
        ]);
        const entry = { id: 2, commandLine: 'help', layoutLines };
        const { rerender } = render(
            <TerminalEntryView
                entry={entry}
                columns={80}
                onRunCommand={() => {}}
            />
        );

        rerender(
            <TerminalEntryView
                entry={entry}
                columns={40}
                onRunCommand={() => {}}
            />
        );

        expect(layoutLines).toHaveBeenLastCalledWith(40);
        expect(screen.getByText('width 40')).toBeInTheDocument();
    });
});
