import ChartCrosshair from '@/components/pages/articles/ArticleChart/ChartCrosshair';
import ChartGrid from '@/components/pages/articles/ArticleChart/ChartGrid';
import ChartLines from '@/components/pages/articles/ArticleChart/ChartLines';
import type { ChartLayout } from '@/components/pages/articles/ArticleChart/chartGeometry';
import type { PlottedSeries } from '@/components/pages/articles/ArticleChart/types';
import type { ChartSpec } from '@/lib/chartSpec';

/**
 * The SVG itself, drawn at the measured width in real pixels, so text stays its
 * true size on a phone instead of shrinking with a scaled viewBox. Its accessible
 * name says what is plotted; the values live in the tooltip and the table.
 */
export default function ChartPlot({
    spec,
    series,
    layout,
    activeIndex,
}: {
    spec: ChartSpec;
    series: PlottedSeries[];
    layout: ChartLayout;
    activeIndex: number | null;
}) {
    const seriesNames = series.map((line) => line.name).join(', ');

    return (
        <svg
            width={layout.width}
            height={layout.height}
            role="img"
            aria-label={`${spec.title}. Lines shown: ${seriesNames}.`}
        >
            <ChartGrid
                spec={spec}
                layout={layout}
            />
            <ChartLines
                series={series}
                layout={layout}
                ySuffix={spec.ySuffix}
            />
            {activeIndex !== null && (
                <ChartCrosshair
                    series={series}
                    layout={layout}
                    index={activeIndex}
                />
            )}
        </svg>
    );
}
