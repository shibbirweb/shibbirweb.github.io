import { spotlightSurfaceAttribute } from '@/components/pages/common/spotlightSurface';
import { escapeHtml } from '@/utils/escapeHtml';

// A ```tree fence: a folder layout written as indented lines, rendered at build
// time into a real tree (icons, guide lines, a note beside each entry). Plain HTML
// with no JavaScript: folders fold with <details>, so it works everywhere,
// reading modes included.
//
//   docs/plan/multi-currency/
//       README.md                  # the rules, the parts, progress
//       part-01-touchpoints.md     # one file per part
//       results/
//           touchpoints.md
//
// A name ending in `/` (or one with entries under it) is a folder. Two or more
// spaces, then `#`, start the entry's note.

export interface FileTreeNode {
    name: string;
    note?: string;
    isFolder: boolean;
    children: FileTreeNode[];
}

/** A tab counts as this many spaces of indent. */
const TAB_WIDTH = 4;
/** `name  # note`: the note needs whitespace before its `#`. */
const NOTE_PATTERN = /^(.*?)\s+#\s+(.*)$/;

function indentOf(line: string): number {
    const leading = line.match(/^[ \t]*/)?.[0] ?? '';
    return [...leading].reduce(
        (width, character) => width + (character === '\t' ? TAB_WIDTH : 1),
        0
    );
}

/** Parses the fence body into the top-level entries, each with its children. */
export function parseFileTree(source: string): FileTreeNode[] {
    const roots: FileTreeNode[] = [];
    const stack: { indent: number; node: FileTreeNode }[] = [];

    for (const rawLine of source.split('\n')) {
        if (!rawLine.trim()) {
            continue;
        }
        const indent = indentOf(rawLine);
        const text = rawLine.trim();
        const noteMatch = text.match(NOTE_PATTERN);
        const name = (noteMatch?.[1] ?? text).trim();
        const node: FileTreeNode = {
            name,
            note: noteMatch?.[2]?.trim() || undefined,
            isFolder: name.endsWith('/'),
            children: [],
        };

        while (stack.length && stack[stack.length - 1].indent >= indent) {
            stack.pop();
        }
        const parent = stack[stack.length - 1]?.node;
        if (parent) {
            parent.isFolder = true;
            parent.children.push(node);
        } else {
            roots.push(node);
        }
        stack.push({ indent, node });
    }

    return roots;
}

// Lucide-style 16px icons, inline so the tree needs no requests and no script.
const ICON_ATTRIBUTES =
    'xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const CHEVRON_ICON = `<svg class="file-tree__chevron" ${ICON_ATTRIBUTES}><path d="m9 18 6-6-6-6"/></svg>`;
const FOLDER_ICON = `<svg class="file-tree__icon file-tree__icon--folder" ${ICON_ATTRIBUTES}><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`;
const FILE_ICON = `<svg class="file-tree__icon file-tree__icon--file" ${ICON_ATTRIBUTES}><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></svg>`;

/** Name and note share one column, so a note that wraps stays under its name. */
function renderRowText(node: FileTreeNode): string {
    const note = node.note
        ? `<span class="file-tree__note">${escapeHtml(node.note)}</span>`
        : '';
    return (
        `<span class="file-tree__text">` +
        `<span class="file-tree__name">${escapeHtml(node.name)}</span>${note}` +
        `</span>`
    );
}

function renderNode(node: FileTreeNode): string {
    if (!node.isFolder) {
        return (
            `<li class="file-tree__item">` +
            `<span class="file-tree__row">${FILE_ICON}${renderRowText(node)}</span>` +
            `</li>`
        );
    }
    // An empty folder has nothing to fold, so it gets no chevron and lines up
    // with the files beside it.
    if (node.children.length === 0) {
        return (
            `<li class="file-tree__item">` +
            `<span class="file-tree__row">${FOLDER_ICON}${renderRowText(node)}</span>` +
            `</li>`
        );
    }
    return (
        `<li class="file-tree__item">` +
        `<details open>` +
        `<summary class="file-tree__row">${CHEVRON_ICON}${FOLDER_ICON}${renderRowText(node)}</summary>` +
        renderList(node.children) +
        `</details>` +
        `</li>`
    );
}

/**
 * One level of the tree. It carries its longest name's length, so the notes of
 * siblings line up in one column, and says whether a folder is among them, since
 * only then do files need indenting past the folders' chevrons.
 */
function renderList(nodes: FileTreeNode[]): string {
    if (nodes.length === 0) {
        return '';
    }
    const nameWidth = Math.max(...nodes.map((node) => node.name.length));
    const hasFolders = nodes.some((node) => node.isFolder);
    const className = hasFolders
        ? 'file-tree__list file-tree__list--has-folders'
        : 'file-tree__list';
    return (
        `<ul class="${className}" style="--file-tree-name-width: ${nameWidth}">` +
        nodes.map(renderNode).join('') +
        `</ul>`
    );
}

/**
 * The tree as HTML, on the code-block surface (bar, accent bloom, spotlight). A
 * single top-level folder moves up into the bar as its path, so the body starts
 * with what is inside it.
 */
export function renderFileTree(source: string): string {
    const roots = parseFileTree(source);
    const soleRoot = roots.length === 1 && roots[0].isFolder ? roots[0] : null;
    const path = soleRoot
        ? `<span class="code-block__path">${escapeHtml(soleRoot.name)}</span>`
        : '';
    const body = soleRoot ? soleRoot.children : roots;

    return (
        `<figure class="code-block file-tree not-prose" ${spotlightSurfaceAttribute}="true">` +
        `<figcaption class="code-block__bar">` +
        `<span class="code-block__meta">` +
        `<span class="code-block__lang">Folder</span>` +
        path +
        `</span>` +
        `</figcaption>` +
        `<div class="file-tree__body">${renderList(body)}</div>` +
        `</figure>`
    );
}
