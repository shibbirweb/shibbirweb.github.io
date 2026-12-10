import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TerminalWindow from '@/components/layout/MiniTerminal/TerminalWindow';
import {
    promptLabel,
    terminalTitle,
} from '@/components/layout/MiniTerminal/contents';
import { sampleArticles } from '@tests/helpers/terminal';

vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: vi.fn() }),
}));

function renderWindow(expanded = true) {
    const handlers = { onMinimize: vi.fn(), onClose: vi.fn() };
    const view = render(
        <TerminalWindow
            articles={sampleArticles}
            expanded={expanded}
            {...handlers}
        />
    );
    return { ...view, ...handlers };
}

function runCommand(commandLine: string) {
    const input = screen.getByRole('textbox', { name: 'Command' });
    fireEvent.change(input, { target: { value: commandLine } });
    fireEvent.submit(input);
}

describe('TerminalWindow', () => {
    it('is a labelled, non-modal dialog with a live output log', () => {
        renderWindow();
        const dialog = screen.getByRole('dialog', { name: terminalTitle });

        expect(dialog).toHaveAttribute('aria-modal', 'false');
        expect(dialog).toHaveAttribute('data-state', 'open');
        expect(screen.getByRole('log')).toHaveAttribute('aria-live', 'polite');
    });

    it('puts the cursor in the prompt when it unfolds', () => {
        renderWindow();

        expect(screen.getByRole('textbox', { name: 'Command' })).toHaveFocus();
    });

    it('runs a typed command and echoes it after the prompt', () => {
        renderWindow();

        runCommand('whoami');

        expect(screen.getByText(`${promptLabel} whoami`)).toBeInTheDocument();
        expect(screen.getByRole('log')).toHaveTextContent('guest');
    });

    it('runs a command clicked in the output', () => {
        renderWindow();

        fireEvent.click(screen.getByRole('button', { name: 'about' }));

        expect(screen.getByText(`${promptLabel} about`)).toBeInTheDocument();
    });

    it('minimizes on Escape and from the yellow light', () => {
        const { onMinimize } = renderWindow();

        fireEvent.keyDown(screen.getByRole('textbox', { name: 'Command' }), {
            key: 'Escape',
        });
        fireEvent.click(
            screen.getByRole('button', { name: 'Minimize terminal' })
        );

        expect(onMinimize).toHaveBeenCalledTimes(2);
    });

    it('closes from the red light and on exit', () => {
        const { onClose } = renderWindow();

        fireEvent.click(screen.getByRole('button', { name: 'Close terminal' }));
        runCommand('exit');

        expect(onClose).toHaveBeenCalledTimes(2);
    });

    it('maximizes from the green light and back', () => {
        renderWindow();

        fireEvent.click(
            screen.getByRole('button', { name: 'Maximize terminal' })
        );
        fireEvent.click(
            screen.getByRole('button', { name: 'Restore terminal size' })
        );

        expect(
            screen.getByRole('button', { name: 'Maximize terminal' })
        ).toBeInTheDocument();
    });

    it('folds away inert, keeping the session', () => {
        const { rerender, container } = renderWindow();
        runCommand('whoami');

        rerender(
            <TerminalWindow
                articles={sampleArticles}
                expanded={false}
                onMinimize={() => {}}
                onClose={() => {}}
            />
        );
        const dialog = container.querySelector('section')!;

        expect(dialog).toHaveAttribute('data-state', 'folded');
        expect(dialog).toHaveAttribute('inert');
        expect(dialog).toHaveTextContent(`${promptLabel} whoami`);
    });
});
