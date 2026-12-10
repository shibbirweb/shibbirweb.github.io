import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useScrollToLatest } from '@/components/layout/MiniTerminal/TerminalWindow/hooks/useScrollToLatest';

function scrollingContainer(scrollHeight: number) {
    const container = document.createElement('div');
    Object.defineProperty(container, 'scrollHeight', {
        configurable: true,
        get: () => scrollHeight,
    });
    return container;
}

describe('useScrollToLatest', () => {
    it('pins the transcript to its newest output', () => {
        const container = scrollingContainer(500);

        renderHook(() => useScrollToLatest({ current: container }, 1, 56));

        expect(container.scrollTop).toBe(500);
    });

    it('re-pins when an entry arrives or the width changes', () => {
        const container = scrollingContainer(500);
        const { rerender } = renderHook(
            ({ entryCount, columns }) =>
                useScrollToLatest({ current: container }, entryCount, columns),
            { initialProps: { entryCount: 1, columns: 56 } }
        );

        container.scrollTop = 0;
        rerender({ entryCount: 1, columns: 40 });
        expect(container.scrollTop).toBe(500);

        container.scrollTop = 0;
        rerender({ entryCount: 2, columns: 40 });
        expect(container.scrollTop).toBe(500);
    });
});
