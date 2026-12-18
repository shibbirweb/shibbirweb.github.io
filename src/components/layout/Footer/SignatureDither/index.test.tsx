import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SignatureDither from '@/components/layout/Footer/SignatureDither';

vi.mock(
    '@/components/layout/Footer/SignatureDither/githubActivityStore',
    () => ({
        watchGithubActivity: vi.fn(() => () => {}),
    })
);
vi.mock(
    '@/components/layout/Footer/SignatureDither/SignatureDither.module.css',
    () => ({
        default: {
            surface: 'dither-surface',
            paper: 'dither-paper',
            ditherCanvas: 'dither-canvas',
        },
    })
);

describe('SignatureDither', () => {
    beforeEach(() => {
        // jsdom has no canvas backend; the dither simply skips drawing.
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
            null
        );
    });

    it('stacks the solid wordmark and the dither canvas', () => {
        const { container } = render(<SignatureDither />);

        expect(container.querySelector('svg path')).not.toBeNull();
        expect(container.querySelector('canvas')).not.toBeNull();
    });

    it('is decorative, so screen readers skip both layers', () => {
        const { container } = render(<SignatureDither />);

        expect(container.querySelector('svg')).toHaveAttribute(
            'aria-hidden',
            'true'
        );
        expect(container.querySelector('canvas')).toHaveAttribute(
            'aria-hidden',
            'true'
        );
        expect(container).toHaveTextContent('');
    });

    it('lays the canvas over the wordmark inside one surface', () => {
        const { container } = render(<SignatureDither />);
        const surface = container.firstElementChild;

        expect(surface).toHaveClass('dither-surface', 'grid', 'relative');
        expect(container.querySelector('svg')).toHaveClass('dither-paper');
        expect(container.querySelector('canvas')).toHaveClass('dither-canvas');
        expect(container.querySelector('canvas')?.parentElement).toBe(surface);
    });
});
