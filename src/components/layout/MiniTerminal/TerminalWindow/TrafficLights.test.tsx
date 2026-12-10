import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TrafficLights from '@/components/layout/MiniTerminal/TerminalWindow/TrafficLights';

function renderLights(isMaximized = false) {
    const handlers = {
        onClose: vi.fn(),
        onMinimize: vi.fn(),
        onToggleMaximize: vi.fn(),
    };
    render(
        <TrafficLights
            isMaximized={isMaximized}
            {...handlers}
        />
    );
    return handlers;
}

describe('TrafficLights', () => {
    it('orders the lights close, minimize, maximize, as on a Mac', () => {
        renderLights();

        expect(
            screen
                .getAllByRole('button')
                .map((button) => button.getAttribute('aria-label'))
        ).toEqual(['Close terminal', 'Minimize terminal', 'Maximize terminal']);
    });

    it('wires each light to its action', () => {
        const handlers = renderLights();

        fireEvent.click(screen.getByRole('button', { name: 'Close terminal' }));
        fireEvent.click(
            screen.getByRole('button', { name: 'Minimize terminal' })
        );
        fireEvent.click(
            screen.getByRole('button', { name: 'Maximize terminal' })
        );

        expect(handlers.onClose).toHaveBeenCalledOnce();
        expect(handlers.onMinimize).toHaveBeenCalledOnce();
        expect(handlers.onToggleMaximize).toHaveBeenCalledOnce();
    });

    it('offers to restore the size once maximized', () => {
        renderLights(true);

        expect(
            screen.getByRole('button', { name: 'Restore terminal size' })
        ).toBeInTheDocument();
    });
});
