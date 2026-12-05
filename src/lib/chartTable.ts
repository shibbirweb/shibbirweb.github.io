import { formatChartValue, type ChartSpec } from '@/lib/chartSpec';
import { escapeHtml } from '@/utils/escapeHtml';

// The table view of a ```chart fence, written into the HTML at build time.
//
// It is the chart's accessible twin and its no-JavaScript fallback: every value
// the hover tooltip shows is reachable here without hovering, browser reading
// modes keep a table where they would drop the interactive chart, and readers
// without JavaScript get the numbers instead of a JSON blob. Collapsed by default,
// so it costs the page one line until someone opens it.

/** The `<details>` table for one chart, as an HTML string. */
export function renderChartTable(spec: ChartSpec): string {
    const header =
        `<th scope="col">${escapeHtml(spec.xName)}</th>` +
        spec.series
            .map((line) => `<th scope="col">${escapeHtml(line.name)}</th>`)
            .join('');

    const rows = spec.series[0].values
        .map((_, index) => {
            const cells = spec.series
                .map(
                    (line) =>
                        `<td>${escapeHtml(formatChartValue(line.values[index], spec.ySuffix))}</td>`
                )
                .join('');
            return `<tr><th scope="row">${spec.xStart + index}</th>${cells}</tr>`;
        })
        .join('');

    return (
        `<details class="chart-table">` +
        `<summary>Show the numbers: ${escapeHtml(spec.title)}</summary>` +
        `<table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table>` +
        `</details>`
    );
}
