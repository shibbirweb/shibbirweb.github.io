import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DitherName from '@/components/pages/home/HeroArea/HeroName/DitherName';
import { startDitherName } from '@/components/pages/home/HeroArea/HeroName/DitherName/startDitherName';

vi.mock(
    '@/components/pages/home/HeroArea/HeroName/DitherName/startDitherName',
    () => ({ startDitherName: vi.fn() })
);
const mockedStart = vi.mocked(startDitherName);

function stubReducedMotion(reduceMotion: boolean) {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)' && reduceMotion,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
    }));
}

function renderStage() {
    return render(
        <div data-hero-stage="">
            <DitherName />
            <span data-letter="">S</span>
            <span data-letter="">h</span>
        </div>
    );
}

describe('useDitherName', () => {
    const stopDither = vi.fn();

    beforeEach(() => {
        stopDither.mockReset();
        mockedStart.mockReset();
        mockedStart.mockReturnValue(stopDither);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('starts on the stage with its canvas and letters, and stops on unmount', () => {
        stubReducedMotion(false);
        const { container, unmount } = renderStage();

        expect(mockedStart).toHaveBeenCalledTimes(1);
        const [canvas, stage, letters] = mockedStart.mock.calls[0];
        expect(canvas).toBe(container.querySelector('canvas'));
        expect(stage).toBe(container.querySelector('[data-hero-stage]'));
        expect(letters.map((letter) => letter.textContent)).toEqual(['S', 'h']);

        unmount();
        expect(stopDither).toHaveBeenCalledTimes(1);
    });

    it('never starts with reduced motion', () => {
        stubReducedMotion(true);
        renderStage();

        expect(mockedStart).not.toHaveBeenCalled();
    });
});
