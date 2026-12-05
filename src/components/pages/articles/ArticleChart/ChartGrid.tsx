import styles from '@/components/pages/articles/ArticleChart/ArticleChart.module.css';
import {
    CHART_MARGIN,
    type ChartLayout,
} from '@/components/pages/articles/ArticleChart/chartGeometry';
import { formatChartValue, type ChartSpec } from '@/lib/chartSpec';

/** Space between a tick label and the axis it labels, in px. */
const TICK_LABEL_GAP = 8;

/**
 * The recessive frame of reference: hairline horizontal gridlines with their
 * values, the baseline, x ticks, and the two axis titles. Everything here is one
 * step off the surface so the lines stay the loudest thing on the chart.
 */
export default function ChartGrid({
    spec,
    layout,
}: {
    spec: ChartSpec;
    layout: ChartLayout;
}) {
    const plotLeft = CHART_MARGIN.left;
    const plotRight = CHART_MARGIN.left + layout.plotWidth;
    const plotBottom = CHART_MARGIN.top + layout.plotHeight;

    return (
        <g>
            {layout.yTicks.map((value) => (
                <g key={value}>
                    <line
                        x1={plotLeft}
                        x2={plotRight}
                        y1={layout.yAt(value)}
                        y2={layout.yAt(value)}
                        className={
                            value === 0 ? styles.baseline : styles.gridLine
                        }
                    />
                    <text
                        x={plotLeft - TICK_LABEL_GAP}
                        y={layout.yAt(value)}
                        textAnchor="end"
                        dominantBaseline="middle"
                        className={styles.tickLabel}
                    >
                        {formatChartValue(value, spec.ySuffix)}
                    </text>
                </g>
            ))}
            {layout.xTicks.map((value) => {
                const x = layout.xAt(value - spec.xStart);
                return (
                    <text
                        key={value}
                        x={x}
                        y={plotBottom + TICK_LABEL_GAP + 8}
                        textAnchor="middle"
                        className={styles.tickLabel}
                    >
                        {value}
                    </text>
                );
            })}
            <text
                x={plotLeft + layout.plotWidth / 2}
                y={layout.height - 4}
                textAnchor="middle"
                className={styles.axisTitle}
            >
                {spec.xLabel}
            </text>
            <text
                transform={`translate(12 ${CHART_MARGIN.top + layout.plotHeight / 2}) rotate(-90)`}
                textAnchor="middle"
                className={styles.axisTitle}
            >
                {spec.yLabel}
            </text>
        </g>
    );
}
