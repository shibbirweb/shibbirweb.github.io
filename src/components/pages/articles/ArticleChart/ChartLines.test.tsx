import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ChartLines from '@/components/pages/articles/ArticleChart/ChartLines';
import {
    buildChartLayout,
    linePath,
} from '@/components/pages/articles/ArticleChart/chartGeometry';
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
        { name: 'My split plan', values: [17, 109] },
        { name: 'Compacted at 400k', values: [12, 124] },
        { name: 'No compaction', values: [12, 488] },
    ],
};
const layout = buildChartLayout(spec, 600);
const plotted: PlottedSeries[] = spec.series.map((line, index) => ({
    ...line,
    seriesNumber: index + 1,
}));

function renderLines(series: PlottedSeries[]) {
    return render(
        <svg>
            <ChartLines
                series={series}
                layout={layout}
                ySuffix={spec.ySuffix}
            />
        </svg>
    );
}

describe('ChartLines', () => {
    it('draws one path per line, the first series last so it paints on top', () => {
        const { container } = renderLines(plotted);

        const paths = Array.from(container.querySelectorAll('path'));
        expect(paths.map((path) => path.dataset.series)).toEqual([
            '3',
            '2',
            '1',
        ]);
        expect(paths[2]).toHaveAttribute(
            'd',
            linePath(spec.series[0].values, layout)
        );
    });

    it('labels clear line ends with their last value, and drops one that would collide', () => {
        const { container } = renderLines(plotted);

        const labels = Array.from(container.querySelectorAll('text')).map(
            (label) => label.textContent
        );
        expect(labels).toEqual(['109k', '488k']);
    });

    it('keeps each line on its own series number when another is hidden', () => {
        const { container } = renderLines([plotted[0], plotted[2]]);

        expect(
            Array.from(container.querySelectorAll('path')).map(
                (path) => path.dataset.series
            )
        ).toEqual(['3', '1']);
    });
});
