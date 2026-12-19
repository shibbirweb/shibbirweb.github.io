import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { usePrefersReducedMotion } from '@/components/animations/PageEffects/hooks/usePrefersReducedMotion';

/**
 * Stands in for window.matchMedia with a reduced motion setting the test can
 * flip, telling the listeners the hook added, as a browser would.
 */
function mockReducedMotion(initiallyReduced: boolean) {
    const listeners = new Set<() => void>();
    const media = {
        matches: initiallyReduced,
        media: '(prefers-reduced-motion: reduce)',
        addEventListener: (_type: string, listener: () => void) => {
            listeners.add(listener);
        },
        removeEventListener: (_type: string, listener: () => void) => {
            listeners.delete(listener);
        },
    };
    vi.spyOn(window, 'matchMedia').mockImplementation(
        () => media as unknown as MediaQueryList
    );
    return {
        listeners,
        setReduced(isReduced: boolean) {
            media.matches = isReduced;
            for (const listener of listeners) {
                listener();
            }
        },
    };
}

describe('usePrefersReducedMotion', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('reads the setting after mount', () => {
        mockReducedMotion(false);

        const { result } = renderHook(() => usePrefersReducedMotion());

        expect(result.current).toBe(false);
    });

    it('is true when the device asks for reduced motion', () => {
        mockReducedMotion(true);

        const { result } = renderHook(() => usePrefersReducedMotion());

        expect(result.current).toBe(true);
    });

    it('follows a change of the setting', () => {
        const setting = mockReducedMotion(false);
        const { result } = renderHook(() => usePrefersReducedMotion());

        act(() => setting.setReduced(true));
        expect(result.current).toBe(true);

        act(() => setting.setReduced(false));
        expect(result.current).toBe(false);
    });

    it('stops listening once unmounted', () => {
        const setting = mockReducedMotion(false);
        const { unmount } = renderHook(() => usePrefersReducedMotion());
        expect(setting.listeners.size).toBe(1);

        unmount();

        expect(setting.listeners.size).toBe(0);
    });
});
