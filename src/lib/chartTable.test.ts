import { describe, expect, it } from 'vitest';
import type { ChartSpec } from '@/lib/chartSpec';
import { renderChartTable } from '@/lib/chartTable';

const spec: ChartSpec = {
    title: 'Context <per> turn',
    xLabel: 'Turn of the work',
    xName: 'Turn',
    xStart: 5,
    yLabel: 'Thousands of tokens',
    ySuffix: 'k',
    series: [
        { name: 'Split & plan', values: [17, 21, 25] },
        { name: 'No compaction', values: [12, 16, 1200] },
    ],
};

describe('renderChartTable', () => {
    const html = renderChartTable(spec);

    it('is a collapsed details block whose summary names the chart', () => {
        expect(html.startsWith('<details class="chart-table">')).toBe(true);
        expect(html).not.toContain('<details class="chart-table" open');
        expect(html).toContain(
            '<summary>Show the numbers: Context &lt;per&gt; turn</summary>'
        );
    });

    it('heads the columns with the x name and every series name, escaped', () => {
        expect(html).toContain(
            '<thead><tr><th scope="col">Turn</th><th scope="col">Split &amp; plan</th><th scope="col">No compaction</th></tr></thead>'
        );
    });

    it('writes one row per point, numbered from x start, values with the suffix', () => {
        expect(html.match(/<tr><th scope="row">/g)).toHaveLength(3);
        expect(html).toContain(
            '<tr><th scope="row">5</th><td>17k</td><td>12k</td></tr>'
        );
        expect(html).toContain(
            '<tr><th scope="row">7</th><td>25k</td><td>1,200k</td></tr>'
        );
    });
});
