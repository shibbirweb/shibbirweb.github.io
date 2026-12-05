import { act, renderHook } from '@testing-library/react';
import type { FocusEvent, KeyboardEvent, PointerEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { buildChartLayout } from '@/components/pages/articles/ArticleChart/chartGeometry';
import { useChartHover } from '@/components/pages/articles/ArticleChart/hooks/useChartHover';
import type { ChartSpec } from '@/lib/chartSpec';

const spec: ChartSpec = {
    title: 'Context per turn',
    xLabel: 'Turn of the work',
    xName: 'Turn',
    xStart: 1,
    yLabel: 'Tokens',
    ySuffix: 'k',
    series: [{ name: 'Split plan', values: [17, 21, 25, 29, 33] }],
};
const layout = buildChartLayout(spec, 600);
const PLOT_LEFT_ON_PAGE = 40;

function key(name: string) {
    return {
        key: name,
        preventDefault: vi.fn(),
    } as unknown as KeyboardEvent<HTMLElement>;
}

function pointerAt(chartX: number) {
    return {
        clientX: PLOT_LEFT_ON_PAGE + chartX,
        currentTarget: {
            getBoundingClientRect: () => ({ left: PLOT_LEFT_ON_PAGE }),
        },
    } as unknown as PointerEvent<HTMLElement>;
}

function focusOnPlot() {
    const element = document.createElement('div');
    return {
        target: element,
        currentTarget: element,
    } as unknown as FocusEvent<HTMLElement>;
}

describe('useChartHover', () => {
    it('shows no crosshair until something hovers or focuses the plot', () => {
        const { result } = renderHook(() => useChartHover(layout));

        expect(result.current.activeIndex).toBeNull();
    });

    it('snaps the pointer to the nearest point and clears on leave', () => {
        const { result } = renderHook(() => useChartHover(layout));

        act(() =>
            result.current.plotHandlers.onPointerMove(
                pointerAt(layout.xAt(2) + 4)
            )
        );
        expect(result.current.activeIndex).toBe(2);

        act(() => result.current.plotHandlers.onPointerLeave());
        expect(result.current.activeIndex).toBeNull();
    });

    it('places the crosshair on pointer down too, for a tap', () => {
        const { result } = renderHook(() => useChartHover(layout));

        act(() =>
            result.current.plotHandlers.onPointerDown(pointerAt(layout.xAt(1)))
        );
        expect(result.current.activeIndex).toBe(1);
    });

    it('starts keyboard focus on the last point and clears on blur', () => {
        const { result } = renderHook(() => useChartHover(layout));

        act(() => result.current.plotHandlers.onFocus(focusOnPlot()));
        expect(result.current.activeIndex).toBe(4);

        act(() => result.current.plotHandlers.onBlur());
        expect(result.current.activeIndex).toBeNull();
    });

    it('steps with the arrow keys, stops at the ends, and jumps with Home and End', () => {
        const { result } = renderHook(() => useChartHover(layout));
        const press = (name: string) =>
            act(() => result.current.plotHandlers.onKeyDown(key(name)));

        press('ArrowLeft');
        expect(result.current.activeIndex).toBe(3);
        press('Home');
        expect(result.current.activeIndex).toBe(0);
        press('ArrowLeft');
        expect(result.current.activeIndex).toBe(0);
        press('End');
        expect(result.current.activeIndex).toBe(4);
        press('ArrowRight');
        expect(result.current.activeIndex).toBe(4);
    });

    it('stops the page from scrolling on the keys it uses, and ignores other keys', () => {
        const { result } = renderHook(() => useChartHover(layout));
        const arrow = key('ArrowRight');
        const letter = key('a');

        act(() => result.current.plotHandlers.onKeyDown(arrow));
        act(() => result.current.plotHandlers.onKeyDown(letter));

        expect(arrow.preventDefault).toHaveBeenCalled();
        expect(letter.preventDefault).not.toHaveBeenCalled();
    });

    it('does nothing before the chart has a layout', () => {
        const { result } = renderHook(() => useChartHover(null));

        act(() => result.current.plotHandlers.onPointerMove(pointerAt(100)));
        act(() => result.current.plotHandlers.onKeyDown(key('Home')));
        act(() => result.current.plotHandlers.onFocus(focusOnPlot()));

        expect(result.current.activeIndex).toBeNull();
    });
});
