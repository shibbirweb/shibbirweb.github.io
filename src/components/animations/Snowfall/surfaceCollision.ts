import {
    maximumLedgeGrains,
    pushOutReachPx,
} from '@/components/animations/Snowfall/contents';
import { hasInk, snowTopY } from '@/components/animations/Snowfall/snowPile';
import type { SurfaceShape } from '@/components/animations/PageEffects/effectSurfaces';
import type { Point } from '@/components/animations/Snowfall/surfaceGeometry';
import {
    firstSolidRowBelow,
    isSolid,
    nearestOpenX,
} from '@/components/animations/Snowfall/surfaceShape';
import type { TrackedSurface } from '@/components/animations/Snowfall/trackedSurface';

/**
 * What happened when a piece of snow met a surface on its way from one point
 * to the next (in the surface's own coordinates): it missed the surface
 * (`clear`); came down on the snow along its top at `x` and will settle into
 * it there (`landed`); came to rest some other way, on a ledge or melting in
 * (`settled`); or was stopped or pushed by the solid body and ends up at `x`,
 * `y` instead (`deflected`).
 */
export type SurfaceContact =
    | { kind: 'clear' }
    | { kind: 'landed'; x: number }
    | { kind: 'settled' }
    | { kind: 'deflected'; x: number; y: number };

/**
 * What snow does when it comes down on a surface: `settle` adds it to the
 * snow there; `melt` (fine powder) lets it vanish into that snow without
 * adding any; `bounce` (snow just shaken off this very letter) keeps it from
 * resting there yet, so it is only stopped.
 */
export type LandingMode = 'settle' | 'melt' | 'bounce';

const CLEAR: SurfaceContact = { kind: 'clear' };
const SETTLED: SurfaceContact = { kind: 'settled' };

function deflected(x: number, y: number): SurfaceContact {
    return { kind: 'deflected', x, y };
}

/**
 * Whether a piece of snow at (x, y) touches the solid body: its centre or its
 * lower edge (the part that strikes a surface below it) is inside.
 */
function touchesSolid(
    shape: SurfaceShape,
    x: number,
    y: number,
    radius: number
): boolean {
    return isSolid(shape, x, y) || isSolid(shape, x, y + radius * 0.5);
}

/**
 * Meets a piece of snow of `radius` with a surface's solid body, as if the
 * letter were steel. Falling onto its top (or the snow already there) it lands,
 * to settle into the pile there; falling onto a ledge lower down (reached from the
 * side) it rests there as a single grain; drifting into a side it stops against
 * the wall and keeps falling beside it; and when the letter itself has been
 * moved onto it, it is pushed out to the nearest open air. `landing` says what
 * coming to rest means for this piece. Never lets snow pass through.
 */
export function collideWithSurface(
    tracked: TrackedSurface,
    before: Point,
    after: Point,
    radius: number,
    landing: LandingMode
): SurfaceContact {
    const { pile, shape } = tracked;
    if (!pile || !shape) {
        return CLEAR;
    }

    const column = Math.floor(after.x);
    if (hasInk(pile, column)) {
        const top = snowTopY(pile, column);
        const crossesTop =
            before.y + radius <= top + 0.5 && after.y + radius >= top;
        if (crossesTop) {
            if (landing === 'bounce') {
                return deflected(after.x, top - radius);
            }
            if (landing === 'melt') {
                return SETTLED;
            }
            return { kind: 'landed', x: after.x };
        }
    }

    const probe = radius * 0.5;
    if (!touchesSolid(shape, after.x, after.y, radius)) {
        return CLEAR;
    }

    if (touchesSolid(shape, before.x, before.y, radius)) {
        const openX = nearestOpenX(
            shape,
            after.x,
            after.y,
            probe,
            pushOutReachPx
        );
        if (openX !== null) {
            const side = Math.sign(openX - after.x);
            return deflected(openX + side * radius, after.y);
        }
        if (hasInk(pile, column)) {
            return deflected(after.x, snowTopY(pile, column) - radius * 1.5);
        }
        return CLEAR;
    }

    const fallsOntoLedge =
        after.y >= before.y && touchesSolid(shape, before.x, after.y, radius);
    if (fallsOntoLedge) {
        const ledgeRow =
            firstSolidRowBelow(
                shape,
                before.x,
                before.y + probe,
                after.y + probe
            ) ?? after.y + probe;
        const restingY = ledgeRow - radius * 0.7;
        if (landing === 'bounce') {
            return deflected(before.x, restingY);
        }
        if (
            landing === 'settle' &&
            tracked.ledgeGrains.length < maximumLedgeGrains
        ) {
            tracked.ledgeGrains.push({ x: before.x, y: restingY, radius });
        }
        return SETTLED;
    }

    return deflected(before.x, before.y);
}
