import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TrafficLightButton from '@/components/layout/MiniTerminal/TerminalWindow/TrafficLightButton';

describe('TrafficLightButton', () => {
    it('is a labelled button that runs its action', () => {
        const onClick = vi.fn();
        render(
            <TrafficLightButton
                kind="close"
                label="Close terminal"
                onClick={onClick}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Close terminal' }));

        expect(onClick).toHaveBeenCalledOnce();
    });

    it('paints the macOS colour for its kind, glyph hidden until hover', () => {
        render(
            <TrafficLightButton
                kind="minimize"
                label="Minimize terminal"
                onClick={() => {}}
            />
        );
        const button = screen.getByRole('button', {
            name: 'Minimize terminal',
        });

        expect(button.querySelector('.bg-\\[\\#FEBC2E\\]')).toBeInTheDocument();
        expect(button.querySelector('svg')).toHaveClass('opacity-0');
    });
});
