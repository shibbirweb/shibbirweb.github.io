import type {
    TerminalLine,
    TerminalSegment,
} from '@/components/layout/MiniTerminal/types';
import { textSegment } from '@/components/layout/MiniTerminal/commands/segments';

/** One table cell: inline segments, so a cell can hold links and commands. */
export type TableCell = TerminalSegment[];

export interface TableOptions {
    /** Column titles; leave out for a plain key/value table. */
    headers?: string[];
    rows: TableCell[][];
    /** The terminal's width in characters; the table never draws wider. */
    maxWidth: number;
}

/** No column is squeezed narrower than this, however tight the terminal. */
const minimumColumnWidth = 4;

const ellipsis = '…';

function cellLength(cell: TableCell): number {
    return cell.reduce((total, segment) => total + segment.text.length, 0);
}

/** The same segment with different text. */
function withText(segment: TerminalSegment, text: string): TerminalSegment {
    return { ...segment, text };
}

/**
 * Splits a cell into the words it wraps by: text and links break at spaces
 * (each word keeps its link), commands stay whole so they remain runnable.
 */
function cellWords(cell: TableCell): TerminalSegment[] {
    return cell.flatMap((segment) => {
        if (segment.type === 'command') {
            return [segment];
        }
        return segment.text
            .split(' ')
            .filter((word) => word !== '')
            .map((word) => withText(segment, word));
    });
}

/** A word cut down to `width` with an ellipsis when it cannot fit at all. */
function fitWord(word: TerminalSegment, width: number): TerminalSegment {
    if (word.text.length <= width) {
        return word;
    }
    return withText(word, `${word.text.slice(0, width - 1)}${ellipsis}`);
}

/** Word-wraps a cell into lines no longer than `width`. */
export function wrapCell(cell: TableCell, width: number): TableCell[] {
    const lines: TableCell[] = [];
    let currentLine: TableCell = [];
    let currentLength = 0;

    for (const word of cellWords(cell)) {
        const fitted = fitWord(word, width);
        const lengthWithWord =
            currentLength === 0
                ? fitted.text.length
                : currentLength + 1 + fitted.text.length;

        if (currentLength > 0 && lengthWithWord > width) {
            lines.push(currentLine);
            currentLine = [];
            currentLength = 0;
        }
        if (currentLength > 0) {
            currentLine.push(textSegment(' '));
            currentLength += 1;
        }
        currentLine.push(fitted);
        currentLength += fitted.text.length;
    }
    lines.push(currentLine);

    return lines;
}

/** The longest word in a cell: the narrowest it can wrap without cutting one. */
function longestWordLength(cell: TableCell): number {
    return Math.max(0, ...cellWords(cell).map((word) => word.text.length));
}

/** Index of the largest value, or -1 when none is above zero. */
function indexOfLargest(values: number[]): number {
    const largest = Math.max(...values);
    return largest > 0 ? values.indexOf(largest) : -1;
}

/**
 * Each column's width: its widest cell, narrowed until the whole table (with
 * its borders) fits `maxWidth`. Space comes first from whichever column has the
 * most room above its longest word, so text wraps between whole words; only
 * when every column is down to its longest word does the widest give way
 * further (down to `minimumColumnWidth`), cutting words with an ellipsis.
 */
export function columnWidths(
    cellsByColumn: TableCell[][],
    maxWidth: number
): number[] {
    const widths = cellsByColumn.map((cells) =>
        Math.max(1, ...cells.map(cellLength))
    );
    const wordWidths = cellsByColumn.map((cells) =>
        Math.max(1, ...cells.map(longestWordLength))
    );
    const borderWidth = 3 * widths.length + 1;
    let total = widths.reduce((sum, width) => sum + width, 0) + borderWidth;

    while (total > maxWidth) {
        const roomyColumn = indexOfLargest(
            widths.map((width, index) => width - wordWidths[index])
        );
        const column =
            roomyColumn >= 0
                ? roomyColumn
                : indexOfLargest(
                      widths.map((width) => width - minimumColumnWidth)
                  );
        if (column < 0) {
            break;
        }
        widths[column] -= 1;
        total -= 1;
    }

    return widths;
}

/** A border line such as `├──────┼────┤`, drawn muted. */
function borderLine(
    widths: number[],
    [left, middle, right]: [string, string, string]
): TerminalLine {
    const runs = widths.map((width) => '─'.repeat(width + 2));
    return [textSegment(`${left}${runs.join(middle)}${right}`, 'muted')];
}

/** One table row, as many terminal lines as its tallest wrapped cell. */
function rowLines(row: TableCell[], widths: number[]): TerminalLine[] {
    const wrapped = row.map((cell, index) => wrapCell(cell, widths[index]));
    const height = Math.max(...wrapped.map((cellLines) => cellLines.length));

    return Array.from({ length: height }, (_, lineIndex) =>
        wrapped
            .flatMap((cellLines, columnIndex) => {
                const content = cellLines[lineIndex] ?? [];
                const padding = widths[columnIndex] - cellLength(content);
                return [
                    textSegment(columnIndex === 0 ? '│ ' : ' │ ', 'muted'),
                    ...content,
                    textSegment(' '.repeat(padding)),
                ];
            })
            .concat(textSegment(' │', 'muted'))
    );
}

/**
 * Draws a box table the way CLI tools print one, sized to the terminal:
 *
 * ┌──────┬──────────┐
 * │ NAME │ TYPE     │
 * ├──────┼──────────┤
 * │ ...  │ ...      │
 * ├──────┼──────────┤
 * │ ...  │ ...      │
 * └──────┴──────────┘
 *
 * A rule runs between every row, so wrapped rows stay easy to tell apart.
 */
export function renderTable({
    headers,
    rows,
    maxWidth,
}: TableOptions): TerminalLine[] {
    const headerCells = (headers ?? []).map((header) => [
        textSegment(header, 'heading'),
    ]);
    const allRows = headers ? [headerCells, ...rows] : rows;
    const columnCount = Math.max(...allRows.map((row) => row.length));
    const cellsByColumn = Array.from({ length: columnCount }, (_, index) =>
        allRows.map((row) => row[index] ?? [])
    );
    const widths = columnWidths(cellsByColumn, maxWidth);

    return [
        borderLine(widths, ['┌', '┬', '┐']),
        ...(headers
            ? [
                  ...rowLines(headerCells, widths),
                  borderLine(widths, ['├', '┼', '┤']),
              ]
            : []),
        ...rows.flatMap((row, index) => [
            ...(index === 0 ? [] : [borderLine(widths, ['├', '┼', '┤'])]),
            ...rowLines(row, widths),
        ]),
        borderLine(widths, ['└', '┴', '┘']),
    ];
}
