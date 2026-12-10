import type { UsesSectionData } from '@/components/pages/uses/types';

/**
 * Where a card sits in its chapter's 21-column grid (large screens). The spans
 * are Fibonacci numbers, so paired cards split in the golden ratio: a `major`
 * card takes 13 columns and the `minor` card beside it 8 (13 / 8 = 1.625,
 * about phi). Three compact cards share a row as `third`s (7 each), and a
 * `full` card spans all 21.
 */
export type UsesCardPlacement = 'major' | 'minor' | 'third' | 'full';

/**
 * Lays a chapter's cards out in rows. A `full` card gets its own row; a `wide`
 * card becomes the major half of a golden pair with the compact card after it;
 * other compact cards fill rows of three, and a leftover pair is set as a
 * golden pair too. A card left alone in its row spans the full width, so no
 * row ever ends in an empty slot.
 */
export function chapterPlacements(
    sections: UsesSectionData[]
): UsesCardPlacement[] {
    const placements: UsesCardPlacement[] = [];
    let compactRun: number[] = [];

    const flushCompactRun = () => {
        const leftover = compactRun.length % 3;
        const evenCount = compactRun.length - leftover;
        compactRun.forEach((sectionIndex, runIndex) => {
            placements[sectionIndex] = compactPlacement(
                runIndex,
                evenCount,
                leftover
            );
        });
        compactRun = [];
    };

    for (let index = 0; index < sections.length; index++) {
        const size = sections[index].size;
        if (size === 'full') {
            flushCompactRun();
            placements[index] = 'full';
            continue;
        }
        if (size === 'wide') {
            flushCompactRun();
            const partner = sections[index + 1];
            if (partner && partner.size === undefined) {
                placements[index] = 'major';
                placements[index + 1] = 'minor';
                index++;
                continue;
            }
            placements[index] = 'full';
            continue;
        }
        compactRun.push(index);
    }
    flushCompactRun();

    return placements;
}

/** A compact card's placement from its position in a run of compact cards. */
function compactPlacement(
    runIndex: number,
    evenCount: number,
    leftover: number
): UsesCardPlacement {
    if (runIndex < evenCount) {
        return 'third';
    }
    if (leftover === 1) {
        return 'full';
    }
    if (runIndex === evenCount) {
        return 'major';
    }

    return 'minor';
}
