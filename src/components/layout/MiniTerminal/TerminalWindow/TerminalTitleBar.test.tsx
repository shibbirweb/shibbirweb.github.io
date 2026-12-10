import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TerminalTitleBar from '@/components/layout/MiniTerminal/TerminalWindow/TerminalTitleBar';
import { terminalFolderName } from '@/components/layout/MiniTerminal/contents';

function renderBar() {
    const handlers = {
        onClose: vi.fn(),
        onMinimize: vi.fn(),
        onToggleMaximize: vi.fn(),
    };
    render(
        <TerminalTitleBar
            isMaximized={false}
            {...handlers}
        />
    );
    return handlers;
}

describe('TerminalTitleBar', () => {
    it('shows the working folder after the lights', () => {
        renderBar();

        expect(screen.getByText(terminalFolderName)).toBeInTheDocument();
    });

    it('toggles maximize on a double-click of the bar', () => {
        const { onToggleMaximize } = renderBar();

        fireEvent.doubleClick(screen.getByText(terminalFolderName));

        expect(onToggleMaximize).toHaveBeenCalledOnce();
    });

    it('ignores a double-click on a light', () => {
        const { onToggleMaximize, onMinimize } = renderBar();

        fireEvent.doubleClick(
            screen.getByRole('button', { name: 'Minimize terminal' })
        );

        expect(onToggleMaximize).not.toHaveBeenCalled();
        expect(onMinimize).not.toHaveBeenCalled();
    });
});
