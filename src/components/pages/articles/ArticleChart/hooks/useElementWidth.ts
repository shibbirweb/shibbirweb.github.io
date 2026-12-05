'use client';

import { useEffect, useState, type RefObject } from 'react';

/**
 * The element's current content width in px, kept in step with a ResizeObserver.
 * 0 until the first measurement, so a caller can skip drawing until it is known.
 */
export function useElementWidth(ref: RefObject<HTMLElement | null>): number {
    const [width, setWidth] = useState(0);

    useEffect(() => {
        const element = ref.current;
        if (!element) {
            return;
        }
        const observer = new ResizeObserver(([entry]) => {
            setWidth(Math.round(entry.contentRect.width));
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [ref]);

    return width;
}
