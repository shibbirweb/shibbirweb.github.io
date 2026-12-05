import { useEffect, useState, type RefObject } from 'react';

/**
 * Whether a line-clamped element hides some of its text, re-measured whenever
 * its box resizes (viewport, font load, grid column changes). Measuring is
 * paused while `paused` is true, since an expanded element no longer clamps
 * and would always read as fitting.
 */
export function useLineClampOverflow(
    elementRef: RefObject<HTMLElement | null>,
    paused: boolean
) {
    const [overflowing, setOverflowing] = useState(false);

    useEffect(() => {
        const element = elementRef.current;
        if (!element || paused) {
            return;
        }

        const measure = () => {
            setOverflowing(element.scrollHeight > element.clientHeight + 1);
        };
        measure();

        const resizeObserver = new ResizeObserver(measure);
        resizeObserver.observe(element);
        return () => resizeObserver.disconnect();
    }, [elementRef, paused]);

    return overflowing;
}
