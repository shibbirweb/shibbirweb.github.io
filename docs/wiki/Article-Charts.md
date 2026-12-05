# Article charts

> **In short:** A ` ```chart ` block holds a small JSON description of a line chart. The build writes its numbers as a collapsed table, and the browser draws it as an SVG chart with a clickable legend that hides and shows lines, end labels, and a hover crosshair whose tooltip shows every shown line at that point.

## Files involved

| File                                                        | What it does                                                          |
| ----------------------------------------------------------- | --------------------------------------------------------------------- |
| `src/lib/chartSpec.ts`                                      | The JSON contract, `parseChartSpec`, and how values are written.      |
| `src/lib/chartTable.ts`                                     | The "Show the numbers" `<details>` table, as HTML.                    |
| `src/lib/markdown.ts`                                       | Emits the hidden `<pre class="chart">` source plus the table.         |
| `src/components/pages/articles/ArticleChart/index.tsx`      | Finds the blocks and portals a chart into each. Lazy loads the chart. |
| `ArticleChart/hooks/useChartIslands.ts`                     | Parses each block and adds a host element after it.                   |
| `ArticleChart/LineChart.tsx`                                | The frame: title, legend, plot, tooltip.                              |
| `ArticleChart/ChartPlot.tsx`, `ChartGrid.tsx`               | The SVG, gridlines, ticks and axis titles.                            |
| `ArticleChart/ChartLines.tsx`, `endLabels.ts`               | The lines, and which line ends get a value label.                     |
| `ArticleChart/ChartCrosshair.tsx`, `ChartTooltip.tsx`       | The hover line, markers and the readout.                              |
| `ArticleChart/chartGeometry.ts`                             | Scales, nice tick values, paths, nearest point.                       |
| `ArticleChart/hooks/useChartHover.ts`, `useElementWidth.ts` | Pointer and arrow key position; the measured width.                   |
| `ArticleChart/hooks/useSeriesVisibility.ts`, `types.ts`     | Which lines the reader hid; a shown line keeps its series number.     |
| `ArticleChart/ArticleChart.module.css`                      | Frame, accent bloom, the series palette for light and dark.           |

## The syntax

```json
{
    "title": "Context sent at each turn",
    "x": { "label": "Turn of the work", "name": "Turn", "start": 1 },
    "y": { "label": "Thousands of tokens", "suffix": "k" },
    "series": [
        { "name": "My split plan", "values": [17, 21, 25] },
        { "name": "No compaction", "values": [12, 16, 20] }
    ]
}
```

- `title`, `x.label`, `y.label` and at least one series are required.
- `x.name` is the short word for the tooltip and table (defaults to `x.label`). `x.start` is the first x value (defaults to 1).
- `y.suffix` goes after every value, for example `k`.
- 1 to 4 series, all with the same number of values.

## How it works

```mermaid
flowchart TD
    A["chart fence"] --> B[markdown.ts: parseChartSpec]
    B -- error --> X[source shown as plain text]
    B -- ok --> C["hidden pre.chart + numbers table"]
    C --> D[Browser: useChartIslands]
    D --> E[next/dynamic LineChart]
    E --> F[SVG at the measured width]
    F --> G[useChartHover: crosshair + tooltip]
```

1. At build, `markdown.ts` parses the block. It writes the JSON into a hidden `<pre class="chart">` and the numbers into a collapsed table right after it.
2. In the browser, `useChartIslands` reads each hidden block and adds a host before the table.
3. `LineChart` loads only on pages that have a chart. It measures its width and draws the SVG in real pixels, so text stays readable on a phone.
4. Moving the pointer (or the arrow keys, Home and End) snaps the crosshair to the nearest point. The tooltip lists every line there.
5. Clicking a name in the legend hides or shows its line. The y axis refits to the lines still shown, and each line keeps its colour. The last shown line cannot be hidden.

## How to change it

- **A new chart:** add a ` ```chart ` block. Put the line the story is about first: it gets the first colour, draws on top, and wins its end label when two ends are close.
- **Colours:** the four `--chart-series-*` values in `ArticleChart.module.css`, light and dark. Validate any change for colour blindness before shipping.
- **Size:** `CHART_HEIGHT` and `CHART_MARGIN` in `chartGeometry.ts`.

## Good to know

- **Never only colour.** The legend names every line, and the table holds every value. Some light mode colours are under 3:1 against the page, which is why both always ship.
- **Reading modes and no JavaScript** get the table, not the chart. The JSON stays hidden.
- **A broken block** shows its source on the page. The content tests parse every chart block.
- **Overlapping lines:** later series draw underneath, so a line hidden under another until it parts is expected. Say so in the text.

## Related pages

- [Article markdown](Article-Markdown.md)
- [Mermaid diagrams](Mermaid-Diagrams.md)
- [Flow diagrams](Flow-Diagrams.md)
- [Reading mode](Reading-Mode.md)
