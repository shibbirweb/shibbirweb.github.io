import { snowClumpArea } from '@/components/animations/Snowfall/contents';

/**
 * The snow lying on one surface (a letter), one entry per 1px column of the
 * surface's box. `surface` is the y of the topmost ink in each column, or -1
 * where the column has none (snow falls straight through it); `depth` is how
 * deep the snow lies on that ink. `bank` gathers snow that has come loose from
 * a column until there is enough of it to fall as a visible clump.
 */
export interface SnowPile {
    surface: Float32Array;
    depth: Float32Array;
    bank: Float32Array;
    maximumDepth: number;
}

/**
 * Snow that has come loose and is ready to fall: from which column, how much
 * (CSS px squared), and which way it left (-1 off the left edge, 1 off the
 * right, 0 shaken straight off).
 */
export interface SnowClump {
    column: number;
    area: number;
    direction: -1 | 0 | 1;
}

export function createSnowPile(
    surface: Float32Array,
    maximumDepth: number
): SnowPile {
    return {
        surface,
        depth: new Float32Array(surface.length),
        bank: new Float32Array(surface.length),
        maximumDepth,
    };
}

/** Whether the column exists and has ink for snow to rest on. */
export function hasInk(pile: SnowPile, column: number): boolean {
    return (
        column >= 0 && column < pile.surface.length && pile.surface[column] >= 0
    );
}

/** The y of the top of the snow in a column (the bare ink when there is none). */
export function snowTopY(pile: SnowPile, column: number): number {
    return pile.surface[column] - pile.depth[column];
}

/** Total snow lying on the surface, in CSS px squared. */
export function pileArea(pile: SnowPile): number {
    let area = 0;
    for (const columnDepth of pile.depth) {
        area += columnDepth;
    }
    return area;
}

/**
 * Lays a rounded mound of snow centred on `centreX`, as a landing flake does.
 * Columns without ink catch none of it; no column grows past the pile's
 * maximum depth.
 */
export function depositSnow(
    pile: SnowPile,
    centreX: number,
    halfWidth: number,
    peakHeight: number
): void {
    const firstColumn = Math.max(0, Math.ceil(centreX - halfWidth));
    const lastColumn = Math.min(
        pile.surface.length - 1,
        Math.floor(centreX + halfWidth)
    );
    for (let column = firstColumn; column <= lastColumn; column++) {
        if (!hasInk(pile, column)) {
            continue;
        }
        const distance = (column + 0.5 - centreX) / halfWidth;
        const added = peakHeight * (1 - distance * distance);
        if (added > 0) {
            pile.depth[column] = Math.min(
                pile.maximumDepth,
                pile.depth[column] + added
            );
        }
    }
}

/**
 * Adds loose snow to a column's bank and, once enough has gathered, empties
 * the bank into a clump that will fall.
 */
function bankSnow(
    pile: SnowPile,
    column: number,
    amount: number,
    direction: SnowClump['direction']
): SnowClump | null {
    pile.bank[column] += amount;
    if (pile.bank[column] < snowClumpArea) {
        return null;
    }
    const area = pile.bank[column];
    pile.bank[column] = 0;
    return { column, area, direction };
}

/**
 * One settling step, as snow does: where the snow in a column stands more than
 * `reposeStepPx` above its neighbour, half the difference slides across. At a
 * cliff in the letter itself (a neighbour whose bare ink is that much lower),
 * the snow drops onto the lower ledge; at the edge of the letter it spills off,
 * to fall. Either way, a column at the rim of a flat top keeps `edgeHoldPx` of
 * it, as snow clings to the edge of a step, while one partway down a slope
 * (such as the curve of an S) keeps none. `tiltSlope` (the tangent of the
 * letter's lean) lowers its downhill side, so a leaning letter's snow slides
 * that way. No snow slides across `barrier` (the boundary just left of that
 * column), if one is given. `rimCohesion` (0 to 1) is how much of the snow
 * just inside a rim the rim itself holds on to, as sticky snow does: with
 * none, a rim keeps only `edgeHoldPx` and the snow slopes up from it like
 * sand; with more, the cap stands up to its edge like a pillow.
 */
export function settleSnowPile(
    pile: SnowPile,
    reposeStepPx: number,
    edgeHoldPx: number,
    tiltSlope: number,
    barrier: number | null = null,
    rimCohesion = 0
): SnowClump[] {
    const { surface, depth } = pile;
    const clumps: SnowClump[] = [];
    const heightAt = (column: number) =>
        depth[column] - surface[column] - column * tiltSlope;

    for (let column = 0; column < surface.length; column++) {
        if (surface[column] < 0) {
            continue;
        }
        for (const direction of [-1, 1] as const) {
            if (depth[column] <= 0) {
                break;
            }
            const neighbour = column + direction;
            const crossesBarrier =
                barrier !== null && column < barrier !== neighbour < barrier;
            if (crossesBarrier) {
                continue;
            }
            const uphill = column - direction;
            const isOnSlope =
                !hasInk(pile, uphill) ||
                surface[column] - surface[uphill] > reposeStepPx;
            const rimHold = Math.max(
                edgeHoldPx,
                hasInk(pile, uphill) ? depth[uphill] * rimCohesion : 0
            );
            const excessOverHold = depth[column] - (isOnSlope ? 0 : rimHold);

            if (!hasInk(pile, neighbour)) {
                if (excessOverHold > 0) {
                    const spilled = excessOverHold / 2;
                    depth[column] -= spilled;
                    const clump = bankSnow(pile, column, spilled, direction);
                    if (clump) {
                        clumps.push(clump);
                    }
                }
                continue;
            }

            const isCliff = surface[neighbour] - surface[column] > reposeStepPx;
            if (isCliff) {
                if (excessOverHold > 0) {
                    const dropped = excessOverHold / 2;
                    depth[column] -= dropped;
                    depth[neighbour] += dropped;
                }
                continue;
            }

            const drop = heightAt(column) - heightAt(neighbour) - reposeStepPx;
            if (drop > 0) {
                const slid = Math.min(depth[column], drop / 2);
                depth[column] -= slid;
                depth[neighbour] += slid;
            }
        }
    }
    return clumps;
}

/**
 * One rounding step, as snow's own stickiness and weight round a cap off: a
 * column of snow standing more than `curvaturePx` deeper than the average of
 * its two neighbours shares the excess with them. Sand heaps into a cone with
 * straight sides; snow, which holds together and slowly creeps under its own
 * weight, lies as a rounded pillow, an even blanket on a broad top that domes
 * over a narrow one. Only depth moves, so the snow keeps following the shape
 * of the ink under it. No snow is shared over a step in the ink taller than
 * `cliffPx` (a ledge below is a separate cap), and none is made or lost.
 */
export function roundSnowPile(
    pile: SnowPile,
    curvaturePx: number,
    cliffPx: number
): void {
    const { surface, depth } = pile;
    const joins = (column: number, neighbour: number) =>
        hasInk(pile, neighbour) &&
        Math.abs(surface[neighbour] - surface[column]) <= cliffPx;

    for (let column = 1; column < surface.length - 1; column++) {
        if (depth[column] <= 0) {
            continue;
        }
        const left = column - 1;
        const right = column + 1;
        if (!joins(column, left) || !joins(column, right)) {
            continue;
        }
        const excess =
            depth[column] - (depth[left] + depth[right]) / 2 - curvaturePx;
        if (excess <= 0) {
            continue;
        }
        // Moving m out (half to each side) lowers the excess by 1.5 m; take
        // half of what would close it, so the step relaxes rather than rings.
        const moved = Math.min(depth[column], excess / 3);
        depth[column] -= moved;
        depth[left] += moved / 2;
        depth[right] += moved / 2;
    }
}

/**
 * Knocks `fraction` (0 to 1) of the snow in every column loose, as a shake
 * does, and returns the clumps ready to fall. A column left with a mere dusting
 * is emptied outright. Loose snow is gathered along each run of neighbouring
 * columns (with whatever an earlier shake left waiting in their banks) and
 * leaves as a clump each time a clump's worth has gathered, so even a thin
 * layer falls as visible snow; what is left over waits in the bank of the
 * column it reached.
 */
export function shedSnowPile(pile: SnowPile, fraction: number): SnowClump[] {
    const clumps: SnowClump[] = [];
    let gathered = 0;
    let gatheredFrom = -1;

    const bankLeftover = (column: number) => {
        if (gathered > 0) {
            pile.bank[column] += gathered;
        }
        gathered = 0;
        gatheredFrom = -1;
    };

    for (let column = 0; column < pile.depth.length; column++) {
        if (!hasInk(pile, column)) {
            if (gatheredFrom >= 0) {
                bankLeftover(column - 1);
            }
            continue;
        }
        const columnDepth = pile.depth[column];
        let shed = columnDepth * fraction;
        if (columnDepth - shed < 0.05) {
            shed = columnDepth;
        }
        pile.depth[column] -= shed;
        const loose = shed + pile.bank[column];
        pile.bank[column] = 0;
        if (loose <= 0) {
            continue;
        }
        if (gatheredFrom < 0) {
            gatheredFrom = column;
        }
        gathered += loose;
        if (gathered >= snowClumpArea) {
            clumps.push({
                column: Math.round((gatheredFrom + column) / 2),
                area: gathered,
                direction: 0,
            });
            gathered = 0;
            gatheredFrom = -1;
        }
    }
    if (gatheredFrom >= 0) {
        bankLeftover(pile.depth.length - 1);
    }
    return clumps;
}
