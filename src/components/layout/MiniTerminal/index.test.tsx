import { useEffect } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MiniTerminal from '@/components/layout/MiniTerminal';
import { sampleArticles } from '@tests/helpers/terminal';

const { mounts } = vi.hoisted(() => ({ mounts: { count: 0 } }));

// The real window is a lazily loaded chunk; a stub stands in so these tests
// cover how the tab drives it (when it mounts, unfolds, folds, restarts).
vi.mock('@/components/layout/MiniTerminal/lazyTerminalWindow', () => ({
    LazyTerminalWindow: function StubWindow({
        expanded,
        onMinimize,
        onClose,
    }: {
        expanded: boolean;
        onMinimize: () => void;
        onClose: () => void;
    }) {
        useEffect(() => {
            mounts.count += 1;
        }, []);
        return (
            <div
                data-testid="terminal-window"
                data-expanded={String(expanded)}
            >
                <button
                    type="button"
                    onClick={onMinimize}
                >
                    stub minimize
                </button>
                <button
                    type="button"
                    onClick={onClose}
                >
                    stub close
                </button>
            </div>
        );
    },
}));

function launcher() {
    return document.querySelector<HTMLButtonElement>(
        'button[aria-haspopup="dialog"]'
    )!;
}

describe('MiniTerminal', () => {
    it('renders only the tab until the visitor opens it', () => {
        render(<MiniTerminal articles={sampleArticles} />);

        expect(
            screen.getByRole('button', { name: 'Open terminal' })
        ).toBeInTheDocument();
        expect(screen.queryByTestId('terminal-window')).toBeNull();
    });

    it('unfolds the window from the tab', () => {
        render(<MiniTerminal articles={sampleArticles} />);

        fireEvent.click(screen.getByRole('button', { name: 'Open terminal' }));

        expect(screen.getByTestId('terminal-window')).toHaveAttribute(
            'data-expanded',
            'true'
        );
        expect(launcher()).toHaveAttribute('inert');
    });

    it('keeps the session when minimized, and restores it from the tab', () => {
        mounts.count = 0;
        render(<MiniTerminal articles={sampleArticles} />);
        fireEvent.click(screen.getByRole('button', { name: 'Open terminal' }));

        fireEvent.click(screen.getByText('stub minimize'));
        expect(screen.getByTestId('terminal-window')).toHaveAttribute(
            'data-expanded',
            'false'
        );

        fireEvent.click(
            screen.getByRole('button', { name: 'Restore terminal' })
        );
        expect(screen.getByTestId('terminal-window')).toHaveAttribute(
            'data-expanded',
            'true'
        );
        expect(mounts.count).toBe(1);
    });

    it('starts a fresh session after a close', () => {
        mounts.count = 0;
        render(<MiniTerminal articles={sampleArticles} />);
        fireEvent.click(screen.getByRole('button', { name: 'Open terminal' }));

        fireEvent.click(screen.getByText('stub close'));
        fireEvent.click(screen.getByRole('button', { name: 'Open terminal' }));

        expect(mounts.count).toBe(2);
    });

    it('toggles with Ctrl+`', () => {
        render(<MiniTerminal articles={sampleArticles} />);

        fireEvent.keyDown(window, {
            key: '`',
            code: 'Backquote',
            ctrlKey: true,
        });

        expect(screen.getByTestId('terminal-window')).toHaveAttribute(
            'data-expanded',
            'true'
        );
    });

    it('stays out of print', () => {
        const { container } = render(
            <MiniTerminal articles={sampleArticles} />
        );

        expect(container.firstElementChild).toHaveClass('print:hidden');
    });
});
