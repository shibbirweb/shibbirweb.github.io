'use client';

import { useState } from 'react';

export interface SeriesVisibility {
    /** The hidden series indexes; a new set only when the reader toggles one. */
    hidden: ReadonlySet<number>;
    isVisible: (seriesIndex: number) => boolean;
    /** Whether this series is the only one still shown, so it cannot be hidden. */
    isLastVisible: (seriesIndex: number) => boolean;
    toggle: (seriesIndex: number) => void;
}

/**
 * Which lines the reader has hidden from the legend. Every line starts shown, and
 * the last visible one cannot be hidden, so the chart is never empty.
 */
export function useSeriesVisibility(seriesCount: number): SeriesVisibility {
    const [hidden, setHidden] = useState<ReadonlySet<number>>(new Set());

    const isVisible = (seriesIndex: number) => !hidden.has(seriesIndex);
    const isLastVisible = (seriesIndex: number) =>
        isVisible(seriesIndex) && seriesCount - hidden.size === 1;

    const toggle = (seriesIndex: number) => {
        if (isLastVisible(seriesIndex)) {
            return;
        }
        setHidden((current) => {
            const next = new Set(current);
            if (next.has(seriesIndex)) {
                next.delete(seriesIndex);
            } else {
                next.add(seriesIndex);
            }
            return next;
        });
    };

    return { hidden, isVisible, isLastVisible, toggle };
}
