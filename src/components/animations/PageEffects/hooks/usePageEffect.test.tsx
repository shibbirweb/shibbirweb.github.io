import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The terminal's choice lives in module state for the rest of a visit, so each
// test loads fresh copies of the hook and the module it reads, as a fresh page
// load would.
async function loadFreshPage() {
    vi.resetModules();
    const { usePageEffect } = await import(
        '@/components/animations/PageEffects/hooks/usePageEffect'
    );
    const { choosePageEffect } = await import(
        '@/components/animations/PageEffects/pageEffect'
    );
    return { usePageEffect, choosePageEffect };
}

describe('usePageEffect', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('shows the season after mount: winter in December', async () => {
        vi.setSystemTime(new Date(2026, 11, 19, 12));
        const { usePageEffect } = await loadFreshPage();

        const { result } = renderHook(() => usePageEffect());

        expect(result.current).toBe('winter');
    });

    it('shows none outside the season', async () => {
        vi.setSystemTime(new Date(2026, 6, 4, 12));
        const { usePageEffect } = await loadFreshPage();

        const { result } = renderHook(() => usePageEffect());

        expect(result.current).toBe('none');
    });

    it('follows a switch made in the terminal, at once', async () => {
        vi.setSystemTime(new Date(2026, 6, 4, 12));
        const { usePageEffect, choosePageEffect } = await loadFreshPage();
        const { result } = renderHook(() => usePageEffect());

        act(() => choosePageEffect('winter'));
        expect(result.current).toBe('winter');

        act(() => choosePageEffect('none'));
        expect(result.current).toBe('none');
    });

    it('stops listening once unmounted', async () => {
        vi.setSystemTime(new Date(2026, 6, 4, 12));
        const { usePageEffect, choosePageEffect } = await loadFreshPage();
        const removeListener = vi.spyOn(window, 'removeEventListener');
        const { unmount } = renderHook(() => usePageEffect());

        unmount();

        expect(removeListener).toHaveBeenCalledWith(
            'pageeffectchange',
            expect.any(Function)
        );
        expect(() => choosePageEffect('winter')).not.toThrow();
        removeListener.mockRestore();
    });
});
