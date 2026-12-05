import type { ChartSeries } from '@/lib/chartSpec';

/**
 * A series the chart is currently drawing. `seriesNumber` is its 1-based place in
 * the spec, and it picks the colour, so a line keeps its colour when the reader
 * hides another one: colour follows the line, never its position on screen.
 */
export interface PlottedSeries extends ChartSeries {
    seriesNumber: number;
}
