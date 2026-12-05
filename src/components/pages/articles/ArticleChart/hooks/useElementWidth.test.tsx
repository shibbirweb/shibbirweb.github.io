import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useElementWidth } from '@/components/pages/articles/ArticleChart/hooks/useElementWidth';
import { stubResizeObserverWidth } from '@tests/helpers/fixedWidthResizeObserver';

describe('useElementWidth', () => {
    let restore: (() => void) | undefined;

    afterEach(() => {
        restore?.();
        restore = undefined;
    });

    it('is 0 when there is no element to measure', () => {
        const { result } = renderHook(() => useElementWidth({ current: null }));

        expect(result.current).toBe(0);
    });

    it('reports the width the ResizeObserver measures, rounded', () => {
        restore = stubResizeObserverWidth(612.4);
        const element = document.createElement('div');

        const { result } = renderHook(() =>
            useElementWidth({ current: element })
        );

        expect(result.current).toBe(612);
    });

    it('disconnects its observer on unmount', () => {
        const disconnect = vi.fn();
        const original = globalThis.ResizeObserver;
        globalThis.ResizeObserver = class {
            observe() {}
            unobserve() {}
            disconnect = disconnect;
        } as unknown as typeof ResizeObserver;
        restore = () => {
            globalThis.ResizeObserver = original;
        };

        const { unmount } = renderHook(() =>
            useElementWidth({ current: document.createElement('div') })
        );
        unmount();

        expect(disconnect).toHaveBeenCalledTimes(1);
    });
});
