import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ChartGrid from '@/components/pages/articles/ArticleChart/ChartGrid';
import { buildChartLayout } from '@/components/pages/articles/ArticleChart/chartGeometry';
import type { ChartSpec } from '@/lib/chartSpec';

const spec: ChartSpec = {
    title: 'Context per turn',
    xLabel: 'Turn of the work',
    xName: 'Turn',
    xStart: 1,
    yLabel: 'Thousands of tokens',
    ySuffix: 'k',
    series: [{ name: 'No compaction', values: [12, 250, 488] }],
};

function renderGrid() {
    return render(
        <svg>
            <ChartGrid
                spec={spec}
                layout={buildChartLayout(spec, 600)}
            />
        </svg>
    );
}

describe('ChartGrid', () => {
    it('draws one horizontal line per y tick', () => {
        const { container } = renderGrid();

        expect(container.querySelectorAll('line')).toHaveLength(6);
    });

    it('labels the y ticks with the suffix, and titles both axes', () => {
        const { container } = renderGrid();

        const texts = Array.from(container.querySelectorAll('text')).map(
            (text) => text.textContent
        );
        expect(texts).toEqual(
            expect.arrayContaining([
                '0k',
                '100k',
                '500k',
                'Turn of the work',
                'Thousands of tokens',
            ])
        );
    });

    it('labels x ticks that fall inside the range', () => {
        const { container } = renderGrid();

        const texts = Array.from(container.querySelectorAll('text')).map(
            (text) => text.textContent
        );
        expect(texts).toEqual(expect.arrayContaining(['1', '2', '3']));
    });
});
