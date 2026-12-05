import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ChartCrosshair from '@/components/pages/articles/ArticleChart/ChartCrosshair';
import { buildChartLayout } from '@/components/pages/articles/ArticleChart/chartGeometry';
import type { PlottedSeries } from '@/components/pages/articles/ArticleChart/types';
import type { ChartSpec } from '@/lib/chartSpec';

const spec: ChartSpec = {
    title: 'Context per turn',
    xLabel: 'Turn',
    xName: 'Turn',
    xStart: 1,
    yLabel: 'Tokens',
    ySuffix: 'k',
    series: [
        { name: 'My split plan', values: [17, 21, 25] },
        { name: 'No compaction', values: [12, 16, 20] },
    ],
};
const layout = buildChartLayout(spec, 600);
const plotted: PlottedSeries[] = spec.series.map((line, index) => ({
    ...line,
    seriesNumber: index + 1,
}));

describe('ChartCrosshair', () => {
    it('draws a vertical hairline at the active point', () => {
        const { container } = render(
            <svg>
                <ChartCrosshair
                    series={plotted}
                    layout={layout}
                    index={1}
                />
            </svg>
        );

        const line = container.querySelector('line');
        expect(line).toHaveAttribute('x1', String(layout.xAt(1)));
        expect(line).toHaveAttribute('x2', String(layout.xAt(1)));
    });

    it('puts a marker on every shown line where it crosses the hairline', () => {
        const { container } = render(
            <svg>
                <ChartCrosshair
                    series={plotted}
                    layout={layout}
                    index={1}
                />
            </svg>
        );

        const markers = Array.from(container.querySelectorAll('circle'));
        expect(markers.map((marker) => marker.dataset.series)).toEqual([
            '1',
            '2',
        ]);
        expect(markers[0]).toHaveAttribute('cy', String(layout.yAt(21)));
        expect(markers[1]).toHaveAttribute('cy', String(layout.yAt(16)));
    });
});
