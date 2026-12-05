// Which lines get a value label at their right end.
//
// Direct labels help only while they stay next to their own line. When two lines
// end close together, nudging the labels apart detaches them from the lines, so
// the later one is dropped instead and the legend plus the tooltip carry it. Earlier
// series win, so a chart puts the line its story is about first.

/** Two end labels closer than this, in px, would overlap. */
export const END_LABEL_MIN_GAP = 14;

export interface EndPoint {
    seriesIndex: number;
    /** The pixel y of the line's last point. */
    y: number;
}

/** The series indexes whose end label fits, in series order. */
export function pickEndLabels(
    ends: EndPoint[],
    minGap: number = END_LABEL_MIN_GAP
): number[] {
    const kept: EndPoint[] = [];
    for (const end of ends) {
        const collides = kept.some(
            (other) => Math.abs(other.y - end.y) < minGap
        );
        if (!collides) {
            kept.push(end);
        }
    }
    return kept.map((end) => end.seriesIndex);
}
