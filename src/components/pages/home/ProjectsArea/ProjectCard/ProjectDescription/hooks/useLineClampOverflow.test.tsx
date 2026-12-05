import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useLineClampOverflow } from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/hooks/useLineClampOverflow';

function paragraphWithHeights(scrollHeight: number, clientHeight: number) {
    const paragraph = document.createElement('p');
    Object.defineProperty(paragraph, 'scrollHeight', {
        configurable: true,
        get: () => scrollHeight,
    });
    Object.defineProperty(paragraph, 'clientHeight', {
        configurable: true,
        get: () => clientHeight,
    });
    return paragraph;
}

const originalResizeObserver = globalThis.ResizeObserver;

function captureResizeObserver() {
    const callbacks: ResizeObserverCallback[] = [];
    globalThis.ResizeObserver = class {
        constructor(callback: ResizeObserverCallback) {
            callbacks.push(callback);
        }
        observe() {}
        unobserve() {}
        disconnect() {}
    } as unknown as typeof ResizeObserver;
    return callbacks;
}

describe('useLineClampOverflow', () => {
    afterEach(() => {
        globalThis.ResizeObserver = originalResizeObserver;
    });

    it('reports overflow when the text is taller than the clamped box', () => {
        const paragraph = paragraphWithHeights(120, 69);

        const { result } = renderHook(() =>
            useLineClampOverflow({ current: paragraph }, false)
        );

        expect(result.current).toBe(true);
    });

    it('reports no overflow when the text fits, allowing a pixel of rounding', () => {
        const paragraph = paragraphWithHeights(70, 69);

        const { result } = renderHook(() =>
            useLineClampOverflow({ current: paragraph }, false)
        );

        expect(result.current).toBe(false);
    });

    it('measures again when the box resizes', () => {
        const callbacks = captureResizeObserver();
        let scrollHeight = 60;
        const paragraph = document.createElement('p');
        Object.defineProperty(paragraph, 'scrollHeight', {
            get: () => scrollHeight,
        });
        Object.defineProperty(paragraph, 'clientHeight', { get: () => 60 });

        const { result } = renderHook(() =>
            useLineClampOverflow({ current: paragraph }, false)
        );
        expect(result.current).toBe(false);

        scrollHeight = 140;
        act(() => {
            callbacks[0]([], {} as ResizeObserver);
        });

        expect(result.current).toBe(true);
    });

    it('keeps its last answer while paused, since an expanded box always fits', () => {
        let scrollHeight = 120;
        const paragraph = document.createElement('p');
        Object.defineProperty(paragraph, 'scrollHeight', {
            get: () => scrollHeight,
        });
        Object.defineProperty(paragraph, 'clientHeight', { get: () => 69 });

        const { result, rerender } = renderHook(
            ({ paused }) =>
                useLineClampOverflow({ current: paragraph }, paused),
            { initialProps: { paused: false } }
        );
        expect(result.current).toBe(true);

        scrollHeight = 69;
        rerender({ paused: true });

        expect(result.current).toBe(true);
    });
});
