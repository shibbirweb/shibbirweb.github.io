import { useEffect, type RefObject } from 'react';

/**
 * Calls `collapse` once the mouse has stayed outside the card holding
 * `elementRef` for `delayMs`; coming back before then cancels it. Only a mouse
 * counts: on touch screens the browser fires a leave right after every tap,
 * which would fold the text away while the visitor is still reading it.
 */
export function useCollapseAfterPointerLeave(
    elementRef: RefObject<HTMLElement | null>,
    open: boolean,
    collapse: () => void,
    delayMs = 2000
) {
    useEffect(() => {
        // The card is the description's <li>, rendered by the server component
        // around it, so it is found from the DOM rather than passed a ref.
        const card = elementRef.current?.closest('li');
        if (!open || !card) {
            return;
        }

        let collapseTimer: number | undefined;
        const cancelCollapse = () => window.clearTimeout(collapseTimer);
        const scheduleCollapse = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') {
                return;
            }
            cancelCollapse();
            collapseTimer = window.setTimeout(collapse, delayMs);
        };

        card.addEventListener('pointerleave', scheduleCollapse);
        card.addEventListener('pointerenter', cancelCollapse);
        return () => {
            cancelCollapse();
            card.removeEventListener('pointerleave', scheduleCollapse);
            card.removeEventListener('pointerenter', cancelCollapse);
        };
    }, [elementRef, open, collapse, delayMs]);
}
