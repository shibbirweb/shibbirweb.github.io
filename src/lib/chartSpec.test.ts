import { describe, expect, it } from 'vitest';
import {
    ChartSpecError,
    MAX_CHART_SERIES,
    formatChartValue,
    parseChartSpec,
} from '@/lib/chartSpec';

function chartSource(overrides: Record<string, unknown> = {}): string {
    return JSON.stringify({
        title: 'Context per turn',
        x: { label: 'Turn of the work', name: 'Turn', start: 1 },
        y: { label: 'Thousands of tokens', suffix: 'k' },
        series: [
            { name: 'Split plan', values: [17, 21, 25] },
            { name: 'No compaction', values: [12, 16, 20] },
        ],
        ...overrides,
    });
}

describe('parseChartSpec', () => {
    it('reads every field of a complete chart', () => {
        expect(parseChartSpec(chartSource())).toEqual({
            title: 'Context per turn',
            xLabel: 'Turn of the work',
            xName: 'Turn',
            xStart: 1,
            yLabel: 'Thousands of tokens',
            ySuffix: 'k',
            series: [
                { name: 'Split plan', values: [17, 21, 25] },
                { name: 'No compaction', values: [12, 16, 20] },
            ],
        });
    });

    it('defaults the x name to the x label, x start to 1 and the suffix to nothing', () => {
        const spec = parseChartSpec(
            chartSource({
                x: { label: 'Month' },
                y: { label: 'Articles' },
            })
        );

        expect(spec.xName).toBe('Month');
        expect(spec.xStart).toBe(1);
        expect(spec.ySuffix).toBe('');
    });

    it('trims the text fields', () => {
        const spec = parseChartSpec(chartSource({ title: '  Spaced  ' }));

        expect(spec.title).toBe('Spaced');
    });

    it('rejects text that is not JSON', () => {
        expect(() => parseChartSpec('{ title: nope')).toThrow(ChartSpecError);
        expect(() => parseChartSpec('{ title: nope')).toThrow(/not valid JSON/);
    });

    it('rejects a JSON value that is not an object', () => {
        expect(() => parseChartSpec('[1, 2]')).toThrow(/must be a JSON object/);
    });

    it('rejects a missing title or axis label', () => {
        expect(() => parseChartSpec(chartSource({ title: '' }))).toThrow(
            /"title"/
        );
        expect(() => parseChartSpec(chartSource({ x: {} }))).toThrow(
            /"x.label"/
        );
        expect(() => parseChartSpec(chartSource({ y: {} }))).toThrow(
            /"y.label"/
        );
    });

    it('rejects no series, and more series than the palette holds', () => {
        const tooMany = Array.from(
            { length: MAX_CHART_SERIES + 1 },
            (_, i) => ({
                name: `Line ${i}`,
                values: [1, 2],
            })
        );

        expect(() => parseChartSpec(chartSource({ series: [] }))).toThrow(
            /1 to 4 lines/
        );
        expect(() => parseChartSpec(chartSource({ series: tooMany }))).toThrow(
            /1 to 4 lines/
        );
    });

    it('rejects a series with fewer than two numbers or a non-number value', () => {
        expect(() =>
            parseChartSpec(
                chartSource({ series: [{ name: 'One', values: [1] }] })
            )
        ).toThrow(/at least two numbers/);
        expect(() =>
            parseChartSpec(
                chartSource({ series: [{ name: 'Text', values: [1, 'two'] }] })
            )
        ).toThrow(/at least two numbers/);
    });

    it('rejects series of different lengths', () => {
        expect(() =>
            parseChartSpec(
                chartSource({
                    series: [
                        { name: 'A', values: [1, 2, 3] },
                        { name: 'B', values: [1, 2] },
                    ],
                })
            )
        ).toThrow(/same number of values/);
    });

    it('rejects a non-number x start and a non-string suffix', () => {
        expect(() =>
            parseChartSpec(chartSource({ x: { label: 'Turn', start: 'one' } }))
        ).toThrow(/"x.start"/);
        expect(() =>
            parseChartSpec(chartSource({ y: { label: 'Tokens', suffix: 3 } }))
        ).toThrow(/"y.suffix"/);
    });
});

describe('formatChartValue', () => {
    it('groups digits and adds the suffix', () => {
        expect(formatChartValue(488, 'k')).toBe('488k');
        expect(formatChartValue(12500, '')).toBe('12,500');
    });
});
