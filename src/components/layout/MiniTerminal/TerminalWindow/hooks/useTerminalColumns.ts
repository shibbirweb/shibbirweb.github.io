'use client';

import { useEffect, useState, type RefObject } from 'react';
import {
    defaultTerminalColumns,
    minimumTerminalColumns,
} from '@/components/layout/MiniTerminal/contents';

/** How many characters the hidden probe holds, to average out rounding. */
export const columnProbeLength = 20;

/**
 * The terminal's width in characters, like a shell's `$COLUMNS`: the
 * scrollback's content width divided by one monospace character's width
 * (measured from `probeRef`, a hidden run of `columnProbeLength` characters).
 * Re-measured whenever the scrollback resizes (maximize, a rotated phone), and
 * every entry re-lays its output out for the new width, as a terminal reflows
 * its scrollback. One column is held back so a table never touches the edge.
 */
export function useTerminalColumns(
    scrollbackRef: RefObject<HTMLElement | null>,
    probeRef: RefObject<HTMLElement | null>
): number {
    const [columns, setColumns] = useState(defaultTerminalColumns);

    useEffect(() => {
        const scrollback = scrollbackRef.current;
        const probe = probeRef.current;
        if (!scrollback || !probe) {
            return;
        }

        const measure = () => {
            const characterWidth =
                probe.getBoundingClientRect().width / columnProbeLength;
            const style = window.getComputedStyle(scrollback);
            const contentWidth =
                scrollback.clientWidth -
                parseFloat(style.paddingLeft) -
                parseFloat(style.paddingRight);
            if (characterWidth <= 0 || contentWidth <= 0) {
                return;
            }
            setColumns(
                Math.max(
                    minimumTerminalColumns,
                    Math.floor(contentWidth / characterWidth) - 1
                )
            );
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(scrollback);

        return () => observer.disconnect();
    }, [scrollbackRef, probeRef]);

    return columns;
}
