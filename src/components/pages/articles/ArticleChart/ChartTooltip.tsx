import styles from '@/components/pages/articles/ArticleChart/ArticleChart.module.css';
import type { ChartLayout } from '@/components/pages/articles/ArticleChart/chartGeometry';
import type { PlottedSeries } from '@/components/pages/articles/ArticleChart/types';
import { formatChartValue, type ChartSpec } from '@/lib/chartSpec';

/** Space between the crosshair and the tooltip's near edge, in px. */
const TOOLTIP_OFFSET = 12;

/**
 * One readout for every shown line at the active point. The value leads and the name
 * follows, each row keyed by a short stroke in its line's colour. It sits beside
 * the crosshair, flipping to the left past the middle so it never runs off the
 * chart. Announced politely, so stepping with the arrow keys is heard as well.
 */
export default function ChartTooltip({
    spec,
    series,
    layout,
    index,
}: {
    spec: ChartSpec;
    series: PlottedSeries[];
    layout: ChartLayout;
    index: number;
}) {
    const x = layout.xAt(index);
    const isOnRight = x > layout.width / 2;

    return (
        <div
            aria-live="polite"
            className={styles.tooltip}
            style={{
                left: isOnRight ? undefined : x + TOOLTIP_OFFSET,
                right: isOnRight
                    ? layout.width - x + TOOLTIP_OFFSET
                    : undefined,
            }}
        >
            <p className={styles.tooltipTitle}>
                {spec.xName} {spec.xStart + index}
            </p>
            <ul className={styles.tooltipRows}>
                {series.map((line) => (
                    <li
                        key={line.name}
                        data-series={line.seriesNumber}
                        className={styles.tooltipRow}
                    >
                        <span
                            aria-hidden
                            className={styles.lineKey}
                        />
                        <span className={styles.tooltipValue}>
                            {formatChartValue(line.values[index], spec.ySuffix)}
                        </span>
                        <span className={styles.tooltipName}>{line.name}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
