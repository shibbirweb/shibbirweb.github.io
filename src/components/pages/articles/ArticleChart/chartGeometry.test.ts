import { describe, expect, it } from 'vitest';
import {
    CHART_HEIGHT,
    CHART_MARGIN,
    buildChartLayout,
    linePath,
    nearestIndex,
    niceStep,
    niceXTicks,
    niceYTicks,
} from '@/components/pages/articles/ArticleChart/chartGeometry';
import type { ChartSpec } from '@/lib/chartSpec';

const spec: ChartSpec = {
    title: 'Context per turn',
    xLabel: 'Turn of the work',
    xName: 'Turn',
    xStart: 1,
    yLabel: 'Thousands of tokens',
    ySuffix: 'k',
    series: [
        { name: 'Split plan', values: [17, 21, 25, 17, 21] },
        { name: 'No compaction', values: [12, 16, 20, 24, 488] },
    ],
};

const WIDTH = 600;

describe('niceStep', () => {
    it('picks 1, 2 or 5 times a power of ten', () => {
        expect(niceStep(488, 5)).toBe(100);
        expect(niceStep(120, 8)).toBe(20);
        expect(niceStep(9, 5)).toBe(2);
        expect(niceStep(30, 6)).toBe(5);
    });

    it('falls back to 1 for an empty range or no count', () => {
        expect(niceStep(0, 5)).toBe(1);
        expect(niceStep(10, 0)).toBe(1);
    });
});

describe('niceYTicks', () => {
    it('starts at 0 and ends at the first step at or above the max', () => {
        expect(niceYTicks(488)).toEqual([0, 100, 200, 300, 400, 500]);
        expect(niceYTicks(4)).toEqual([0, 1, 2, 3, 4]);
    });

    it('still gives a scale for an all-zero chart', () => {
        expect(niceYTicks(0)).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
    });

    it('leaves no floating-point noise in fractional ticks', () => {
        for (const value of niceYTicks(0.9)) {
            expect(String(value).length).toBeLessThanOrEqual(3);
        }
    });
});

describe('niceXTicks', () => {
    it('keeps readable steps inside the range', () => {
        expect(niceXTicks(1, 120, 6)).toEqual([20, 40, 60, 80, 100, 120]);
        expect(niceXTicks(1, 6, 6)).toEqual([1, 2, 3, 4, 5, 6]);
    });

    it('never steps below 1, since every point sits on a whole x value', () => {
        expect(niceXTicks(1, 3, 7)).toEqual([1, 2, 3]);
    });
});

describe('buildChartLayout', () => {
    const layout = buildChartLayout(spec, WIDTH);

    it('fits the plot inside the margins', () => {
        expect(layout.width).toBe(WIDTH);
        expect(layout.height).toBe(CHART_HEIGHT);
        expect(layout.plotWidth).toBe(
            WIDTH - CHART_MARGIN.left - CHART_MARGIN.right
        );
        expect(layout.pointCount).toBe(5);
    });

    it('puts the first point on the left edge and the last on the right', () => {
        expect(layout.xAt(0)).toBe(CHART_MARGIN.left);
        expect(layout.xAt(4)).toBe(CHART_MARGIN.left + layout.plotWidth);
    });

    it('puts 0 on the baseline and the top tick on the top edge', () => {
        expect(layout.yAt(0)).toBe(CHART_MARGIN.top + layout.plotHeight);
        expect(layout.yAt(500)).toBe(CHART_MARGIN.top);
    });

    it('fits the y scale to the drawn series only', () => {
        const splitOnly = buildChartLayout(spec, WIDTH, [spec.series[0]]);

        expect(layout.yTicks.at(-1)).toBe(500);
        expect(splitOnly.yTicks.at(-1)).toBe(25);
    });

    it('never reports a plot narrower than 1px', () => {
        expect(buildChartLayout(spec, 10).plotWidth).toBe(1);
    });
});

describe('linePath', () => {
    it('moves to the first point and draws lines to the rest', () => {
        const layout = buildChartLayout(spec, WIDTH);
        const path = linePath([0, 500], layout);

        expect(path).toBe(
            `M${layout.xAt(0).toFixed(1)},${layout.yAt(0).toFixed(1)} L${layout.xAt(1).toFixed(1)},${layout.yAt(500).toFixed(1)}`
        );
    });
});

describe('nearestIndex', () => {
    const layout = buildChartLayout(spec, WIDTH);

    it('snaps a pointer to the closest point', () => {
        expect(nearestIndex(layout.xAt(2) + 3, layout)).toBe(2);
        expect(nearestIndex(layout.xAt(3) - 3, layout)).toBe(3);
    });

    it('clamps a pointer outside the plot to the ends', () => {
        expect(nearestIndex(0, layout)).toBe(0);
        expect(nearestIndex(WIDTH + 50, layout)).toBe(4);
    });
});
