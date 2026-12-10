import type { UsesBlockData } from '@/components/pages/uses/types';

/** Spans the whole block grid, whatever its column count. */
const fullSpanClassName = 'col-span-full';

/**
 * Spans the whole grid only where it has two columns (a major card), so a tag
 * row with no partner does not leave the slot beside it empty; a full-width
 * card's three-column grid gives it back a single column.
 */
const unpairedSpanClassName = '@lg:col-span-full @3xl:col-span-1';

/**
 * The grid span for one block in a card's block grid (the grid has one column
 * in a compact card, two in a major card and three in a full-width one). Spec
 * sheets, gear notes and text already lay themselves out against the card's
 * width, and a card's only block has nothing to sit beside, so those span the
 * whole grid. Labelled tag rows share its columns; in a run of tag rows of odd
 * length, the last one would sit alone in a two-column row, so it spans that
 * row instead of leaving a blank slot beside it.
 */
export function blockSpanClassName(
    blocks: UsesBlockData[],
    blockIndex: number
): string | undefined {
    const block = blocks[blockIndex];
    if (blocks.length === 1 || block.kind !== 'tags') {
        return fullSpanClassName;
    }

    const { runStart, runEnd } = tagRunAround(blocks, blockIndex);
    const runLength = runEnd - runStart + 1;
    if (runLength % 2 === 1 && blockIndex === runEnd) {
        return unpairedSpanClassName;
    }

    return undefined;
}

/** The first and last index of the run of consecutive tag blocks around one. */
function tagRunAround(blocks: UsesBlockData[], blockIndex: number) {
    let runStart = blockIndex;
    while (runStart > 0 && blocks[runStart - 1].kind === 'tags') {
        runStart--;
    }
    let runEnd = blockIndex;
    while (runEnd < blocks.length - 1 && blocks[runEnd + 1].kind === 'tags') {
        runEnd++;
    }

    return { runStart, runEnd };
}
