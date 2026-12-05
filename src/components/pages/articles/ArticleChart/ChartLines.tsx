import styles from '@/components/pages/articles/ArticleChart/ArticleChart.module.css';
import {
    linePath,
    type ChartLayout,
} from '@/components/pages/articles/ArticleChart/chartGeometry';
import { pickEndLabels } from '@/components/pages/articles/ArticleChart/endLabels';
import type { PlottedSeries } from '@/components/pages/articles/ArticleChart/types';
import { formatChartValue } from '@/lib/chartSpec';

/** Space between a line's last point and its end label, in px. */
const END_LABEL_GAP = 6;

/**
 * The data: one 2px line per shown series, drawn in reverse so the first series
 * (the one the story is about) paints on top where lines overlap. Lines whose
 * ends sit clear of each other carry their last value as a direct label.
 */
export default function ChartLines({
    series,
    layout,
    ySuffix,
}: {
    series: PlottedSeries[];
    layout: ChartLayout;
    ySuffix: string;
}) {
    const lastIndex = layout.pointCount - 1;
    const labelled = new Set(
        pickEndLabels(
            series.map((line) => ({
                seriesIndex: line.seriesNumber,
                y: layout.yAt(line.values[lastIndex]),
            }))
        )
    );

    return (
        <g>
            {[...series].reverse().map((line) => (
                <path
                    key={line.name}
                    d={linePath(line.values, layout)}
                    data-series={line.seriesNumber}
                    className={styles.line}
                />
            ))}
            {series.map((line) =>
                labelled.has(line.seriesNumber) ? (
                    <text
                        key={line.name}
                        x={layout.xAt(lastIndex) + END_LABEL_GAP}
                        y={layout.yAt(line.values[lastIndex])}
                        dominantBaseline="middle"
                        className={styles.endLabel}
                    >
                        {formatChartValue(line.values[lastIndex], ySuffix)}
                    </text>
                ) : null
            )}
        </g>
    );
}
