import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import LauncherButton from '@/components/layout/MiniTerminal/LauncherButton';
import {
    terminalShortcutAriaKeys,
    terminalShortcutLabel,
} from '@/components/layout/MiniTerminal/contents';

function renderLauncher(
    status: 'closed' | 'open' | 'minimized',
    onToggle = vi.fn()
) {
    render(
        <LauncherButton
            buttonRef={createRef()}
            status={status}
            onToggle={onToggle}
        />
    );
    return onToggle;
}

describe('LauncherButton', () => {
    it('opens the terminal when closed', () => {
        const onToggle = renderLauncher('closed');

        fireEvent.click(screen.getByRole('button', { name: 'Open terminal' }));

        expect(onToggle).toHaveBeenCalledOnce();
    });

    it('offers to restore a minimized session, marked with a dot', () => {
        renderLauncher('minimized');
        const button = screen.getByRole('button', {
            name: 'Restore terminal',
        });

        expect(button.querySelector('.rounded-full')).toBeInTheDocument();
    });

    it('goes inert while the window covers it', () => {
        renderLauncher('open');

        expect(
            document.querySelector('button[aria-haspopup="dialog"]')
        ).toHaveAttribute('inert');
    });

    it('advertises the Ctrl+` shortcut', () => {
        renderLauncher('closed');
        const button = screen.getByRole('button', { name: 'Open terminal' });

        expect(button).toHaveAttribute(
            'aria-keyshortcuts',
            terminalShortcutAriaKeys
        );
        expect(button.title).toContain(terminalShortcutLabel);
    });

    it('shows the >_ mark', () => {
        renderLauncher('closed');

        expect(
            screen.getByRole('button', { name: 'Open terminal' }).textContent
        ).toBe('>_');
    });
});
