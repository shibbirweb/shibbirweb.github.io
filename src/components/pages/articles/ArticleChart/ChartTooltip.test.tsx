import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ChartTooltip from '@/components/pages/articles/ArticleChart/ChartTooltip';
import { buildChartLayout } from '@/components/pages/articles/ArticleChart/chartGeometry';
import type { PlottedSeries } from '@/components/pages/articles/ArticleChart/types';
import type { ChartSpec } from '@/lib/chartSpec';

const spec: ChartSpec = {
    title: 'Context per turn',
    xLabel: 'Turn of the work',
    xName: 'Turn',
    xStart: 97,
    yLabel: 'Tokens',
    ySuffix: 'k',
    series: [
        { name: 'My split plan', values: [17, 21, 25] },
        { name: 'Compacted at 400k', values: [396, 400, 40] },
        { name: 'No compaction', values: [396, 400, 404] },
    ],
};
const layout = buildChartLayout(spec, 600);

/** The first and the third line, as if the second were hidden. */
const shown: PlottedSeries[] = [
    { ...spec.series[0], seriesNumber: 1 },
    { ...spec.series[2], seriesNumber: 3 },
];

describe('ChartTooltip', () => {
    it('heads the readout with the x name and the x value', () => {
        render(
            <ChartTooltip
                spec={spec}
                series={shown}
                layout={layout}
                index={2}
            />
        );

        expect(screen.getByText('Turn 99')).toBeInTheDocument();
    });

    it('lists the value then the name of every shown line, and no hidden one', () => {
        render(
            <ChartTooltip
                spec={spec}
                series={shown}
                layout={layout}
                index={2}
            />
        );

        const rows = screen.getAllByRole('listitem');
        expect(rows.map((row) => row.textContent)).toEqual([
            '25kMy split plan',
            '404kNo compaction',
        ]);
        expect(rows[1]).toHaveAttribute('data-series', '3');
        expect(screen.queryByText('Compacted at 400k')).not.toBeInTheDocument();
    });

    it('announces changes politely', () => {
        const { container } = render(
            <ChartTooltip
                spec={spec}
                series={shown}
                layout={layout}
                index={0}
            />
        );

        expect(container.firstElementChild).toHaveAttribute(
            'aria-live',
            'polite'
        );
    });

    it('sits right of the crosshair on the left half and flips left past the middle', () => {
        const { container, rerender } = render(
            <ChartTooltip
                spec={spec}
                series={shown}
                layout={layout}
                index={0}
            />
        );
        const tooltip = container.firstElementChild as HTMLElement;
        expect(tooltip.style.left).not.toBe('');
        expect(tooltip.style.right).toBe('');

        rerender(
            <ChartTooltip
                spec={spec}
                series={shown}
                layout={layout}
                index={2}
            />
        );
        expect(tooltip.style.right).not.toBe('');
        expect(tooltip.style.left).toBe('');
    });
});
