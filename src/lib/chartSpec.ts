// The contract for a ```chart fence in an article: a JSON line chart description.
// Pure and node-free, so the build (markdown.ts, which writes the numbers table)
// and the browser (the interactive chart) parse the very same thing.
//
//   {
//     "title": "Context sent at each turn",
//     "x": { "label": "Turn of the work", "name": "Turn", "start": 1 },
//     "y": { "label": "Thousands of tokens", "suffix": "k" },
//     "series": [
//       { "name": "Split plan", "values": [17, 21, 25] }
//     ]
//   }

/** At most four lines: the palette's first four slots pass every colour check. */
export const MAX_CHART_SERIES = 4;

export interface ChartSeries {
    name: string;
    values: number[];
}

export interface ChartSpec {
    title: string;
    xLabel: string;
    /** The short x name for the tooltip and table, e.g. `Turn` (defaults to the label). */
    xName: string;
    /** The x value of the first point; each later point is one more. */
    xStart: number;
    yLabel: string;
    /** Written after every value in labels and the tooltip, e.g. `k`. */
    ySuffix: string;
    series: ChartSeries[];
}

/** Everything the parser rejects says what is wrong, so a typo fails loudly. */
export class ChartSpecError extends Error {
    constructor(message: string) {
        super(`chart: ${message}`);
        this.name = 'ChartSpecError';
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readText(value: unknown, field: string): string {
    if (typeof value !== 'string' || !value.trim()) {
        throw new ChartSpecError(`"${field}" must be a non-empty string`);
    }
    return value.trim();
}

function readSeries(value: unknown, index: number): ChartSeries {
    if (!isRecord(value)) {
        throw new ChartSpecError(`series ${index + 1} must be an object`);
    }
    const name = readText(value.name, `series[${index}].name`);
    const values = value.values;
    if (
        !Array.isArray(values) ||
        values.length < 2 ||
        !values.every((point) => typeof point === 'number' && isFinite(point))
    ) {
        throw new ChartSpecError(
            `series "${name}" needs "values": an array of at least two numbers`
        );
    }
    return { name, values: values as number[] };
}

/** Parses a ```chart fence body into a ChartSpec, or throws a ChartSpecError. */
export function parseChartSpec(source: string): ChartSpec {
    let data: unknown;
    try {
        data = JSON.parse(source);
    } catch (error) {
        throw new ChartSpecError(
            `not valid JSON (${(error as Error).message})`
        );
    }
    if (!isRecord(data)) {
        throw new ChartSpecError('the body must be a JSON object');
    }

    const x = isRecord(data.x) ? data.x : {};
    const y = isRecord(data.y) ? data.y : {};
    const rawSeries = Array.isArray(data.series) ? data.series : [];

    if (rawSeries.length === 0 || rawSeries.length > MAX_CHART_SERIES) {
        throw new ChartSpecError(
            `"series" must hold 1 to ${MAX_CHART_SERIES} lines`
        );
    }
    const series = rawSeries.map(readSeries);
    const length = series[0].values.length;
    if (series.some((line) => line.values.length !== length)) {
        throw new ChartSpecError(
            'every series needs the same number of values'
        );
    }

    const xStart = x.start ?? 1;
    if (typeof xStart !== 'number' || !isFinite(xStart)) {
        throw new ChartSpecError('"x.start" must be a number');
    }
    const ySuffix = y.suffix ?? '';
    if (typeof ySuffix !== 'string') {
        throw new ChartSpecError('"y.suffix" must be a string');
    }

    const xLabel = readText(x.label, 'x.label');

    return {
        title: readText(data.title, 'title'),
        xLabel,
        xName: x.name === undefined ? xLabel : readText(x.name, 'x.name'),
        xStart,
        yLabel: readText(y.label, 'y.label'),
        ySuffix,
        series,
    };
}

/** A value as every label shows it: grouped digits plus the suffix. */
export function formatChartValue(value: number, suffix: string): string {
    return `${value.toLocaleString('en-US')}${suffix}`;
}
