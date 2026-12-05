'use client';

import {
    useState,
    type FocusEvent,
    type KeyboardEvent,
    type PointerEvent,
} from 'react';
import {
    nearestIndex,
    type ChartLayout,
} from '@/components/pages/articles/ArticleChart/chartGeometry';

export interface ChartHover {
    /** The point the crosshair sits on, or null when nothing is hovered or focused. */
    activeIndex: number | null;
    plotHandlers: {
        onPointerMove: (event: PointerEvent<HTMLElement>) => void;
        onPointerDown: (event: PointerEvent<HTMLElement>) => void;
        onPointerLeave: () => void;
        onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
        onFocus: (event: FocusEvent<HTMLElement>) => void;
        onBlur: () => void;
    };
}

/**
 * The crosshair position. A pointer snaps it to the nearest point, so a reader
 * aims at a turn rather than at a 2px line; the arrow keys step it one point at a
 * time, and Home and End jump to the ends, so the same readout is there without a
 * mouse. Leaving the plot or moving focus away hides it.
 */
export function useChartHover(layout: ChartLayout | null): ChartHover {
    const [activeIndex, setActiveIndex] = useState<number | null>(null);

    const trackPointer = (event: PointerEvent<HTMLElement>) => {
        if (!layout) {
            return;
        }
        const left = event.currentTarget.getBoundingClientRect().left;
        setActiveIndex(nearestIndex(event.clientX - left, layout));
    };

    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (!layout) {
            return;
        }
        const lastIndex = layout.pointCount - 1;
        const current = activeIndex ?? lastIndex;
        const nextIndex = keyTarget(event.key, current, lastIndex);
        if (nextIndex === null) {
            return;
        }
        event.preventDefault();
        setActiveIndex(nextIndex);
    };

    return {
        activeIndex,
        plotHandlers: {
            onPointerMove: trackPointer,
            onPointerDown: trackPointer,
            onPointerLeave: () => setActiveIndex(null),
            onKeyDown,
            // Keyboard focus starts the readout on the last point; a click is
            // already placed by onPointerDown, which runs first.
            onFocus: (event) => {
                if (layout && event.target === event.currentTarget) {
                    setActiveIndex((index) => index ?? layout.pointCount - 1);
                }
            },
            onBlur: () => setActiveIndex(null),
        },
    };
}

/** Where a key moves the crosshair, or null for a key the chart ignores. */
function keyTarget(
    key: string,
    current: number,
    lastIndex: number
): number | null {
    if (key === 'ArrowLeft') {
        return Math.max(current - 1, 0);
    }
    if (key === 'ArrowRight') {
        return Math.min(current + 1, lastIndex);
    }
    if (key === 'Home') {
        return 0;
    }
    if (key === 'End') {
        return lastIndex;
    }
    return null;
}
