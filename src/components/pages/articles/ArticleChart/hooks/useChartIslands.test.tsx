import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useChartIslands } from '@/components/pages/articles/ArticleChart/hooks/useChartIslands';

const VALID_CHART = JSON.stringify({
    title: 'Context per turn',
    x: { label: 'Turn' },
    y: { label: 'Tokens' },
    series: [{ name: 'Split plan', values: [17, 21] }],
});

function chartBlock(source: string): string {
    return `<pre class="chart not-prose" hidden>${source}</pre><details class="chart-table"></details>`;
}

describe('useChartIslands', () => {
    afterEach(() => {
        document.body.innerHTML = '';
        vi.restoreAllMocks();
    });

    it('returns nothing when the page has no chart blocks', () => {
        const { result } = renderHook(() => useChartIslands());

        expect(result.current).toEqual([]);
    });

    it('parses each block and adds a host right after it, before its table', () => {
        document.body.innerHTML = chartBlock(VALID_CHART);

        const { result } = renderHook(() => useChartIslands());

        expect(result.current).toHaveLength(1);
        const [island] = result.current;
        expect(island.spec.title).toBe('Context per turn');
        expect(island.key).toBe('chart-island-0');
        const block = document.querySelector('pre.chart');
        expect(block?.nextElementSibling).toBe(island.host);
        expect(island.host.nextElementSibling).toHaveClass('chart-table');
    });

    it('skips a block that does not parse, and logs why', () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        document.body.innerHTML =
            chartBlock('{ broken') + chartBlock(VALID_CHART);

        const { result } = renderHook(() => useChartIslands());

        expect(result.current).toHaveLength(1);
        expect(result.current[0].key).toBe('chart-island-1');
        expect(error).toHaveBeenCalledTimes(1);
    });

    it('removes its hosts on unmount', () => {
        document.body.innerHTML = chartBlock(VALID_CHART);
        const { unmount } = renderHook(() => useChartIslands());

        unmount();

        expect(
            document.querySelector('pre.chart')?.nextElementSibling
        ).toHaveClass('chart-table');
    });
});
