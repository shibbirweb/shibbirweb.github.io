import styles from '@/components/pages/articles/ArticleChart/ArticleChart.module.css';
import type { SeriesVisibility } from '@/components/pages/articles/ArticleChart/hooks/useSeriesVisibility';
import type { ChartSeries } from '@/lib/chartSpec';

/**
 * Names every line, so a reader never has to match colours alone, and lets them
 * hide or show each one. Each name is a toggle button keyed by a short stroke in
 * its line's colour; the text stays in the text colour. The last line still shown
 * cannot be hidden, so its button is disabled.
 */
export default function ChartLegend({
    series,
    visibility,
}: {
    series: ChartSeries[];
    visibility: SeriesVisibility;
}) {
    return (
        <ul
            aria-label="Lines, click to hide or show"
            className={styles.legend}
        >
            {series.map((line, index) => {
                const isVisible = visibility.isVisible(index);
                return (
                    <li
                        key={line.name}
                        data-series={index + 1}
                    >
                        <button
                            type="button"
                            aria-pressed={isVisible}
                            disabled={visibility.isLastVisible(index)}
                            title={
                                isVisible
                                    ? `Hide ${line.name}`
                                    : `Show ${line.name}`
                            }
                            onClick={() => visibility.toggle(index)}
                            className={styles.legendButton}
                        >
                            <span
                                aria-hidden
                                className={styles.lineKey}
                            />
                            {line.name}
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
