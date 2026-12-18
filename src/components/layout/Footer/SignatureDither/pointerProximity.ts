// How far, in CSS pixels, the lamp reaches past the glyph box before it fully
// fades. The signature sits at the page edge, so it reaches farther above and
// to the sides than below.
export const REACH_TOP = 96;
export const REACH_SIDE = 72;
export const REACH_BOTTOM = 32;

type Box = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;

/**
 * How strongly the lamp shines for a pointer at (`clientX`, `clientY`): 1 while
 * over the glyph box, fading to 0 across the REACH_* margin around it. Each
 * axis is normalised by that side's reach and the two combine radially, so the
 * fade rounds the box's corners.
 */
export function pointerProximity(
    box: Box,
    clientX: number,
    clientY: number
): number {
    const outsideX =
        Math.max(box.left - clientX, 0, clientX - box.right) / REACH_SIDE;
    const outsideY =
        clientY < box.top
            ? (box.top - clientY) / REACH_TOP
            : Math.max(clientY - box.bottom, 0) / REACH_BOTTOM;
    return Math.max(0, 1 - Math.hypot(outsideX, outsideY));
}
