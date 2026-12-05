'use client';

import { useMemo, useRef } from 'react';
import SpotlightBorder from '@/components/pages/common/SpotlightBorder';
import { spotlightSurfaceProps } from '@/components/pages/common/spotlightSurface';
import styles from '@/components/pages/articles/ArticleChart/ArticleChart.module.css';
import ChartLegend from '@/components/pages/articles/ArticleChart/ChartLegend';
import ChartPlot from '@/components/pages/articles/ArticleChart/ChartPlot';
import ChartTooltip from '@/components/pages/articles/ArticleChart/ChartTooltip';
import { buildChartLayout } from '@/components/pages/articles/ArticleChart/chartGeometry';
import { useChartHover } from '@/components/pages/articles/ArticleChart/hooks/useChartHover';
import { useElementWidth } from '@/components/pages/articles/ArticleChart/hooks/useElementWidth';
import { useSeriesVisibility } from '@/components/pages/articles/ArticleChart/hooks/useSeriesVisibility';
import type { PlottedSeries } from '@/components/pages/articles/ArticleChart/types';
import type { ChartSpec } from '@/lib/chartSpec';
import { cn } from '@/utils/cn';

/**
 * One article line chart: title, a legend whose names hide and show their lines,
 * and a plot with a hover crosshair and a tooltip listing every shown line at
 * that point. The arrow keys move the crosshair too.
 *
 * The frame is the same surface the diagrams get (accent bloom, cursor spotlight),
 * so a chart reads as part of the article. Its numbers also sit in the "Show the
 * numbers" table written at build time, right below.
 */
export default function LineChart({ spec }: { spec: ChartSpec }) {
    const plotRef = useRef<HTMLDivElement>(null);
    const width = useElementWidth(plotRef);
    const visibility = useSeriesVisibility(spec.series.length);
    const { hidden } = visibility;
    const plotted = useMemo<PlottedSeries[]>(
        () =>
            spec.series
                .map((line, index) => ({ ...line, seriesNumber: index + 1 }))
                .filter((line) => !hidden.has(line.seriesNumber - 1)),
        [spec, hidden]
    );
    const layout = useMemo(
        () => (width > 0 ? buildChartLayout(spec, width, plotted) : null),
        [spec, width, plotted]
    );
    const { activeIndex, plotHandlers } = useChartHover(layout);

    return (
        <figure
            {...spotlightSurfaceProps}
            className={cn('not-prose', styles.frame)}
        >
            <figcaption className={styles.title}>{spec.title}</figcaption>
            <ChartLegend
                series={spec.series}
                visibility={visibility}
            />
            <div
                ref={plotRef}
                tabIndex={0}
                aria-label={`${spec.title}. Use the left and right arrow keys to read the values at each ${spec.xName.toLowerCase()}.`}
                className={styles.plotArea}
                {...plotHandlers}
            >
                {layout && (
                    <ChartPlot
                        spec={spec}
                        series={plotted}
                        layout={layout}
                        activeIndex={activeIndex}
                    />
                )}
                {layout && activeIndex !== null && (
                    <ChartTooltip
                        spec={spec}
                        series={plotted}
                        layout={layout}
                        index={activeIndex}
                    />
                )}
            </div>
            <SpotlightBorder className={styles.spotlightBorder} />
        </figure>
    );
}
