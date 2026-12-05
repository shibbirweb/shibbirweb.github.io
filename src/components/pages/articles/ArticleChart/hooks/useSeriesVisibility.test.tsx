import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useSeriesVisibility } from '@/components/pages/articles/ArticleChart/hooks/useSeriesVisibility';

describe('useSeriesVisibility', () => {
    it('starts with every series shown and nothing hidden', () => {
        const { result } = renderHook(() => useSeriesVisibility(3));

        expect(result.current.hidden.size).toBe(0);
        expect([0, 1, 2].map(result.current.isVisible)).toEqual([
            true,
            true,
            true,
        ]);
        expect(result.current.isLastVisible(0)).toBe(false);
    });

    it('hides a series on toggle and shows it again on a second toggle', () => {
        const { result } = renderHook(() => useSeriesVisibility(3));

        act(() => result.current.toggle(2));
        expect(result.current.isVisible(2)).toBe(false);
        expect([...result.current.hidden]).toEqual([2]);

        act(() => result.current.toggle(2));
        expect(result.current.isVisible(2)).toBe(true);
    });

    it('never hides the last series still shown', () => {
        const { result } = renderHook(() => useSeriesVisibility(2));

        act(() => result.current.toggle(1));
        expect(result.current.isLastVisible(0)).toBe(true);

        act(() => result.current.toggle(0));
        expect(result.current.isVisible(0)).toBe(true);
    });

    it('keeps the same hidden set between renders until a toggle changes it', () => {
        const { result, rerender } = renderHook(() => useSeriesVisibility(3));
        const before = result.current.hidden;

        rerender();
        expect(result.current.hidden).toBe(before);

        act(() => result.current.toggle(1));
        expect(result.current.hidden).not.toBe(before);
    });
});
