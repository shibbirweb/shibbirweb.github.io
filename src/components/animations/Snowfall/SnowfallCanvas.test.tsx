import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SnowfallCanvas from '@/components/animations/Snowfall/SnowfallCanvas';
import { notifyThemeChange } from '@/components/layout/ThemeToggle/theme';

// jsdom has no canvas drawing, so the loop is replaced with one that records
// how the component drives it.
const { startSnowfall, stop, refreshColors } = vi.hoisted(() => ({
    startSnowfall: vi.fn(),
    stop: vi.fn(),
    refreshColors: vi.fn(),
}));
vi.mock('@/components/animations/Snowfall/startSnowfall', () => ({
    startSnowfall,
}));

function snowCanvas() {
    return screen.getByTestId('snowfall');
}

function cleanerCanvas() {
    return screen.getByTestId('snow-cleaner');
}

describe('SnowfallCanvas', () => {
    beforeEach(() => {
        startSnowfall.mockReset().mockReturnValue({ stop, refreshColors });
        stop.mockReset();
        refreshColors.mockReset();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('draws on two canvases hidden from assistive technology', () => {
        render(<SnowfallCanvas />);

        expect(snowCanvas().tagName).toBe('CANVAS');
        expect(snowCanvas()).toHaveAttribute('aria-hidden', 'true');
        expect(cleanerCanvas().tagName).toBe('CANVAS');
        expect(cleanerCanvas()).toHaveAttribute('aria-hidden', 'true');
    });

    it('keeps the snow faded out and the cleaner hidden until drawing starts', async () => {
        render(<SnowfallCanvas />);

        expect(snowCanvas()).toHaveAttribute('data-snowing', 'false');
        expect(cleanerCanvas()).toHaveAttribute('data-visible', 'false');
        await waitFor(() => expect(startSnowfall).toHaveBeenCalled());
    });

    it('starts the loop on its canvases and fades the snow in', async () => {
        render(<SnowfallCanvas />);

        await waitFor(() => {
            expect(snowCanvas()).toHaveAttribute('data-snowing', 'true');
        });
        expect(startSnowfall).toHaveBeenCalledOnce();
        expect(startSnowfall).toHaveBeenCalledWith(
            snowCanvas(),
            cleanerCanvas()
        );
    });

    it('re-reads the snow colours after the theme changes', async () => {
        const nextFrame = vi
            .spyOn(window, 'requestAnimationFrame')
            .mockImplementation((callback) => {
                callback(0);
                return 0;
            });
        render(<SnowfallCanvas />);
        await waitFor(() => expect(startSnowfall).toHaveBeenCalled());

        act(() => notifyThemeChange());

        expect(nextFrame).toHaveBeenCalled();
        expect(refreshColors).toHaveBeenCalledOnce();
    });

    it('stops the loop when it goes away', async () => {
        const { unmount } = render(<SnowfallCanvas />);
        await waitFor(() => expect(startSnowfall).toHaveBeenCalled());

        unmount();

        expect(stop).toHaveBeenCalledOnce();
    });

    it('never starts the loop when it goes away before the loop loads', async () => {
        const { unmount } = render(<SnowfallCanvas />);
        unmount();

        // Let the pending dynamic import settle.
        await act(async () => {
            await import('@/components/animations/Snowfall/startSnowfall');
        });

        expect(startSnowfall).not.toHaveBeenCalled();
    });
});
