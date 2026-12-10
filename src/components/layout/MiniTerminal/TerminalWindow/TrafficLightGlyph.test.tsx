import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TrafficLightGlyph from '@/components/layout/MiniTerminal/TerminalWindow/TrafficLightGlyph';

describe('TrafficLightGlyph', () => {
    it.each(['close', 'minimize', 'zoom'] as const)(
        'draws the %s mark on the 12px dot grid, hidden from assistive technology',
        (kind) => {
            const { container } = render(<TrafficLightGlyph kind={kind} />);
            const svg = container.querySelector('svg')!;

            expect(svg).toHaveAttribute('viewBox', '0 0 12 12');
            expect(svg).toHaveAttribute('aria-hidden', 'true');
            expect(svg.querySelector('path')).toBeInTheDocument();
        }
    );

    it('fills the zoom triangles and strokes the other marks', () => {
        const { container: zoom } = render(<TrafficLightGlyph kind="zoom" />);
        const { container: close } = render(<TrafficLightGlyph kind="close" />);

        expect(zoom.querySelector('path')).toHaveAttribute(
            'fill',
            'currentColor'
        );
        expect(close.querySelector('path')).toHaveAttribute(
            'stroke',
            'currentColor'
        );
    });
});
