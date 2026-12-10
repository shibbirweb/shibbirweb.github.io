'use client';

import { useEffect, type RefObject } from 'react';

/**
 * Keeps a scrolling transcript pinned to its newest output: re-pinned when an
 * entry arrives and when the width changes, since reflowing the output to a
 * new width changes how tall it is.
 */
export function useScrollToLatest(
    containerRef: RefObject<HTMLElement | null>,
    entryCount: number,
    columns: number
) {
    useEffect(() => {
        const container = containerRef.current;
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, [containerRef, entryCount, columns]);
}
