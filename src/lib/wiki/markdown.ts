// Small Markdown builders for the generated wiki page.

/** An inline link. */
export function markdownLink(label: string, href: string): string {
    return `[${label}](${href})`;
}

/** A link whose label is the URL without its protocol, e.g. `shibbir.me/uses`. */
export function bareLink(href: string): string {
    return markdownLink(href.replace(/^https?:\/\//, ''), href);
}

/** Escapes the one character that would break a table cell. */
function tableCell(text: string): string {
    return text.replace(/\|/g, '\\|');
}

/** A Markdown table with a header row. */
export function markdownTable(headers: string[], rows: string[][]): string[] {
    return [
        `| ${headers.map(tableCell).join(' | ')} |`,
        `| ${headers.map(() => '---').join(' | ')} |`,
        ...rows.map((row) => `| ${row.map(tableCell).join(' | ')} |`),
    ];
}

/** Joins words as prose: `a`, `a and b`, `a, b and c`. */
export function joinAsProse(items: string[]): string {
    if (items.length <= 1) {
        return items.join('');
    }

    return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}
