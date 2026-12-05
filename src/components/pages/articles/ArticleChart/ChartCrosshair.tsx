import styles from '@/components/pages/articles/ArticleChart/ArticleChart.module.css';
import {
    CHART_MARGIN,
    type ChartLayout,
} from '@/components/pages/articles/ArticleChart/chartGeometry';
import type { PlottedSeries } from '@/components/pages/articles/ArticleChart/types';

/** Marker radius: 8px across, plus a 2px surface ring drawn by the stroke. */
const MARKER_RADIUS = 4;

/**
 * The hover readout's anchor on the plot: a hairline at the active point, and a
 * ringed marker where each shown line crosses it, so the tooltip's values can be
 * found on the lines they belong to.
 */
export default function ChartCrosshair({
    series,
    layout,
    index,
}: {
    series: PlottedSeries[];
    layout: ChartLayout;
    index: number;
}) {
    const x = layout.xAt(index);

    return (
        <g>
            <line
                x1={x}
                x2={x}
                y1={CHART_MARGIN.top}
                y2={CHART_MARGIN.top + layout.plotHeight}
                className={styles.crosshair}
            />
            {series.map((line) => (
                <circle
                    key={line.name}
                    cx={x}
                    cy={layout.yAt(line.values[index])}
                    r={MARKER_RADIUS}
                    data-series={line.seriesNumber}
                    className={styles.marker}
                />
            ))}
        </g>
    );
}
