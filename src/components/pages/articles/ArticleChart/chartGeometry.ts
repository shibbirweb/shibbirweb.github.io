import type { ChartSeries, ChartSpec } from '@/lib/chartSpec';

// Pure geometry for the article line chart: scales, tick values and paths. Kept
// apart from the components so it can be unit tested without a DOM, and so the
// plot, the tooltip and the hover hook all agree on where a point sits.

/** Room around the plot for tick labels, axis titles and end labels, in px. */
export const CHART_MARGIN = { top: 12, right: 56, bottom: 44, left: 52 };
/** The plot's full height, margins included, in px. */
export const CHART_HEIGHT = 320;
/** Roughly one x tick per this many px of plot width. */
const X_TICK_SPACING = 72;
/** How many y ticks to aim for. */
const Y_TICK_TARGET = 5;

export interface ChartLayout {
    width: number;
    height: number;
    plotWidth: number;
    plotHeight: number;
    pointCount: number;
    xTicks: number[];
    yTicks: number[];
    /** The pixel x of the point at this index. */
    xAt: (index: number) => number;
    /** The pixel y of this value. */
    yAt: (value: number) => number;
}

/** A readable step (1, 2 or 5 times a power of ten) that splits `range` into about `count` parts. */
export function niceStep(range: number, count: number): number {
    if (range <= 0 || count <= 0) {
        return 1;
    }
    const rough = range / count;
    const magnitude = 10 ** Math.floor(Math.log10(rough));
    const fraction = rough / magnitude;
    if (fraction <= 1) {
        return magnitude;
    }
    if (fraction <= 2) {
        return 2 * magnitude;
    }
    if (fraction <= 5) {
        return 5 * magnitude;
    }
    return 10 * magnitude;
}

/**
 * A tick value with floating-point noise removed: multiplying a step like 0.2
 * leaves values such as 0.6000000000000001, which would show in the labels.
 */
function roundTick(value: number): number {
    return Number(value.toPrecision(12));
}

/** Tick values from 0 up to the first step at or above `max`. */
export function niceYTicks(
    max: number,
    count: number = Y_TICK_TARGET
): number[] {
    const step = niceStep(Math.max(max, 1), count);
    const stepCount = Math.ceil(Math.max(max, 1) / step);
    return Array.from({ length: stepCount + 1 }, (_, index) =>
        roundTick(index * step)
    );
}

/** Whole-number tick values on readable steps that fall inside `[first, last]`. */
export function niceXTicks(
    first: number,
    last: number,
    count: number
): number[] {
    // Points sit on whole steps of x, so a tick between two of them would label
    // a value no point has.
    const step = Math.max(niceStep(last - first, Math.max(count, 1)), 1);
    const firstIndex = Math.ceil(first / step);
    const lastIndex = Math.floor(last / step);
    return Array.from({ length: lastIndex - firstIndex + 1 }, (_, offset) =>
        roundTick((firstIndex + offset) * step)
    );
}

/**
 * Everything the chart needs to place its marks at a given width. The y scale
 * fits only the series being drawn, so hiding a tall line lets the rest fill the
 * plot.
 */
export function buildChartLayout(
    spec: ChartSpec,
    width: number,
    drawnSeries: ChartSeries[] = spec.series
): ChartLayout {
    const pointCount = spec.series[0].values.length;
    const plotWidth = Math.max(
        width - CHART_MARGIN.left - CHART_MARGIN.right,
        1
    );
    const plotHeight = CHART_HEIGHT - CHART_MARGIN.top - CHART_MARGIN.bottom;
    const maxValue = Math.max(...drawnSeries.flatMap((line) => line.values));
    const yTicks = niceYTicks(maxValue);
    const yMax = yTicks[yTicks.length - 1];
    const firstX = spec.xStart;
    const lastX = spec.xStart + pointCount - 1;

    return {
        width,
        height: CHART_HEIGHT,
        plotWidth,
        plotHeight,
        pointCount,
        xTicks: niceXTicks(firstX, lastX, plotWidth / X_TICK_SPACING),
        yTicks,
        xAt: (index) =>
            CHART_MARGIN.left + (index / (pointCount - 1)) * plotWidth,
        yAt: (value) =>
            CHART_MARGIN.top + plotHeight - (value / yMax) * plotHeight,
    };
}

/** The SVG path of one line. */
export function linePath(values: number[], layout: ChartLayout): string {
    return values
        .map((value, index) => {
            const command = index === 0 ? 'M' : 'L';
            return `${command}${layout.xAt(index).toFixed(1)},${layout.yAt(value).toFixed(1)}`;
        })
        .join(' ');
}

/** The index of the point nearest a pointer at `x` px from the chart's left edge. */
export function nearestIndex(x: number, layout: ChartLayout): number {
    const ratio = (x - CHART_MARGIN.left) / layout.plotWidth;
    const index = Math.round(ratio * (layout.pointCount - 1));
    return Math.min(Math.max(index, 0), layout.pointCount - 1);
}
