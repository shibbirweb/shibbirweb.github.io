import { looseSnowGravity } from '@/components/animations/Snowfall/contents';

/**
 * One grain of snow in the granular simulation that brings snow to life where
 * something disturbs it (the cleaner's blade): a small round grain with its
 * position now and a step ago (page coordinates, CSS px; its velocity is the
 * difference), so collisions, friction and gravity move it as real snow moves.
 */
export interface SnowGrain {
    x: number;
    y: number;
    previousX: number;
    previousY: number;
    radius: number;
    /** How many frames in a row it has barely moved: at rest. */
    stillFrames: number;
    /**
     * Seconds left as it escapes round the end of the blade, out of the path
     * (it shrinks and fades away); 0 while it is part of the snow here.
     */
    escapeSeconds: number;
}

/**
 * What the grains collide with: the snow or bare ground under them (the page y
 * of its top at page x), the blade if one is pushing (a solid wall with its
 * face at page x, standing from `bottom` up to `top`, pushing the way of
 * `heading`: -1 to the left, 1 to the right), and the page's width.
 */
export interface GrainColliders {
    floorAt: (x: number) => number;
    blade: {
        x: number;
        top: number;
        bottom: number;
        heading: -1 | 1;
    } | null;
    pageWidth: number;
}

/** Steps each frame is split into, and constraint passes per step: enough to stack grains stably. */
const SUBSTEPS = 4;
const CONSTRAINT_PASSES = 2;
/**
 * Snow's grip: contacts hold fast while they slide less than this share of
 * how hard they press (static friction), and slide with this much drag once
 * they give (kinetic friction). This is what lets a heap stand at a slope.
 */
const STATIC_FRICTION = 0.65;
const KINETIC_FRICTION = 0.4;
/**
 * How firmly snow grips the ground: the farthest a push can shift a grain on
 * it in one step without its giving way (CSS px), and the drag once it does.
 */
const GROUND_GRIP = 0.12;
/** How much of its speed a grain keeps each step (air and snow damping). */
const VELOCITY_KEPT = 0.996;
/** How the blade's face grips snow it presses on: it drags against it. */
const BLADE_GRIP = 0.12;
/** The blade's thickness, behind its face (CSS px). */
const BLADE_THICKNESS = 2;
/**
 * Snow's cohesion: grains within this share of touching distance draw
 * together a little (`COHESION_PULL` of the gap each pass). It is what lets
 * snow stand steeper than loose sand and break away in clumps.
 */
const COHESION_REACH = 1.12;
const COHESION_PULL = 0.12;
/**
 * How much of an overlap each pass undoes: soft, so collisions settle rather
 * than spring apart (snow does not bounce).
 */
const CONTACT_SOFTNESS = 0.6;
/** The farthest a grain may move in one step (CSS px): nothing in snow flies. */
const LONGEST_STEP = 1.5;
/** Moving less than this (CSS px) in a frame counts as still. */
const STILL_DISTANCE = 0.15;
/** The grid cells grains are sorted into to find their neighbours (CSS px). */
const CELL_SIZE = 4;

function cellKey(column: number, row: number): number {
    return column * 73856093 + row * 19349663;
}

/** Sorts grains into grid cells, to find each one's neighbours quickly. */
function buildGrid(grains: SnowGrain[]): Map<number, number[]> {
    const grid = new Map<number, number[]>();
    for (let index = 0; index < grains.length; index++) {
        const grain = grains[index];
        const key = cellKey(
            Math.floor(grain.x / CELL_SIZE),
            Math.floor(grain.y / CELL_SIZE)
        );
        const cell = grid.get(key);
        if (cell) {
            cell.push(index);
        } else {
            grid.set(key, [index]);
        }
    }
    return grid;
}

/**
 * Applies friction to a contact: the tangential part of how far the two sides
 * moved relative to each other this step (`slideX`, `slideY`) is cancelled
 * while it is small for how hard they press (`press`), or dragged against
 * once it is not. Returns the correction to take off the sliding side.
 */
function frictionCorrection(
    slideX: number,
    slideY: number,
    normalX: number,
    normalY: number,
    press: number
): [number, number] {
    const along = slideX * normalX + slideY * normalY;
    const tangentX = slideX - along * normalX;
    const tangentY = slideY - along * normalY;
    const tangentLength = Math.hypot(tangentX, tangentY);
    if (tangentLength === 0) {
        return [0, 0];
    }
    if (tangentLength < STATIC_FRICTION * press) {
        return [tangentX, tangentY];
    }
    const share = Math.min(1, (KINETIC_FRICTION * press) / tangentLength);
    return [tangentX * share, tangentY * share];
}

/**
 * Pushes two overlapping grains apart, with friction between them. Snow does
 * not bounce: the push leaves them no speed apart, so a resting pile stays
 * at rest instead of jiggling itself higher.
 */
function separateGrains(first: SnowGrain, second: SnowGrain): void {
    const offsetX = second.x - first.x;
    const offsetY = second.y - first.y;
    const reach = first.radius + second.radius;
    const distanceSquared = offsetX * offsetX + offsetY * offsetY;
    const cohesionReach = reach * COHESION_REACH;
    if (
        distanceSquared >= cohesionReach * cohesionReach ||
        distanceSquared === 0
    ) {
        return;
    }
    const distance = Math.sqrt(distanceSquared);
    if (distance > reach) {
        // Just apart: the grains' stickiness draws them together.
        const pull = ((distance - reach) * COHESION_PULL) / 2;
        const towardX = (offsetX / distance) * pull;
        const towardY = (offsetY / distance) * pull;
        first.x += towardX;
        first.y += towardY;
        second.x -= towardX;
        second.y -= towardY;
        return;
    }
    const overlap = (reach - distance) * CONTACT_SOFTNESS;
    const normalX = offsetX / distance;
    const normalY = offsetY / distance;
    first.x -= (normalX * overlap) / 2;
    first.y -= (normalY * overlap) / 2;
    second.x += (normalX * overlap) / 2;
    second.y += (normalY * overlap) / 2;

    const separatingSpeed =
        (second.x - second.previousX - (first.x - first.previousX)) * normalX +
        (second.y - second.previousY - (first.y - first.previousY)) * normalY;
    if (separatingSpeed > 0) {
        const half = separatingSpeed / 2;
        first.previousX -= normalX * half;
        first.previousY -= normalY * half;
        second.previousX += normalX * half;
        second.previousY += normalY * half;
    }

    const [correctionX, correctionY] = frictionCorrection(
        second.x - second.previousX - (first.x - first.previousX),
        second.y - second.previousY - (first.y - first.previousY),
        normalX,
        normalY,
        overlap
    );
    first.x += correctionX / 2;
    first.y += correctionY / 2;
    second.x -= correctionX / 2;
    second.y -= correctionY / 2;
}

/**
 * Keeps a grain on the snow (or ground) under it: it lands dead, without
 * bouncing, and grips the snow as it rests. Pushed against a step in lying
 * snow, it rides up onto it, as snow shoved into untouched snow does.
 */
function restOnFloor(grain: SnowGrain, colliders: GrainColliders): void {
    const floor = colliders.floorAt(grain.x);
    const press = grain.y + grain.radius - floor;
    if (press <= 0) {
        return;
    }
    grain.y = floor - grain.radius;
    grain.previousY = Math.max(grain.previousY, grain.y);
    // Snow grips the ground under it: a small push does not shift it, and a
    // harder one only drags it along. So a push heaps snow up rather than
    // sliding it away as a slab.
    const slide = grain.x - grain.previousX;
    if (Math.abs(slide) <= GROUND_GRIP) {
        grain.x = grain.previousX;
    } else {
        grain.x -= Math.sign(slide) * GROUND_GRIP;
    }
}

/**
 * Keeps a grain out of the blade: a grain that was in front of it this frame
 * (`wasAhead`, on the side it pushes toward) and is below its top cannot get
 * past its face, however hard the snow behind it presses; it is shoved ahead
 * of it and drags against it. A grain higher than the blade's top is free to
 * tumble over.
 */
function keepOutOfBlade(
    grain: SnowGrain,
    wasAhead: boolean,
    colliders: GrainColliders
): void {
    const { blade } = colliders;
    if (!blade || !wasAhead || grain.y + grain.radius <= blade.top) {
        return;
    }
    const face = blade.x + blade.heading * grain.radius;
    const isPastFace = blade.heading * (face - grain.x) > 0;
    if (!isPastFace) {
        return;
    }
    grain.x = face;
    grain.y -= (grain.y - grain.previousY) * BLADE_GRIP;
}

/** Whether a grain is on the side of the blade it pushes toward (or in its thickness). */
function isAheadOfBlade(
    grain: SnowGrain,
    blade: NonNullable<GrainColliders['blade']>
): boolean {
    return blade.heading * (grain.x - blade.x) > -BLADE_THICKNESS;
}

/**
 * Moves the grains on by `elapsedSeconds`: each falls under gravity, keeps
 * its momentum, and is pushed out of every grain, floor and blade it runs
 * into, with friction at each contact, so heaps stand, slip and tumble as
 * snow does. Grains pushed off either edge of the page are gone; grains
 * escaping round the blade's ends shrink and fade, and are gone when done.
 * Returns the grains still in play.
 */
export function stepGrains(
    grains: SnowGrain[],
    colliders: GrainColliders,
    elapsedSeconds: number
): SnowGrain[] {
    const stepSeconds = elapsedSeconds / SUBSTEPS;
    const fall = looseSnowGravity * stepSeconds * stepSeconds;
    const startX = grains.map((grain) => grain.x);
    const startY = grains.map((grain) => grain.y);
    const { blade } = colliders;
    const wasAhead = grains.map(
        (grain) => blade !== null && isAheadOfBlade(grain, blade)
    );

    for (let step = 0; step < SUBSTEPS; step++) {
        for (const grain of grains) {
            let velocityX = (grain.x - grain.previousX) * VELOCITY_KEPT;
            let velocityY = (grain.y - grain.previousY) * VELOCITY_KEPT;
            const speed = Math.hypot(velocityX, velocityY);
            if (speed > LONGEST_STEP) {
                velocityX *= LONGEST_STEP / speed;
                velocityY *= LONGEST_STEP / speed;
            }
            grain.previousX = grain.x;
            grain.previousY = grain.y;
            grain.x += velocityX;
            grain.y += velocityY + fall;
        }
        for (let pass = 0; pass < CONSTRAINT_PASSES; pass++) {
            const grid = buildGrid(grains);
            for (let index = 0; index < grains.length; index++) {
                const grain = grains[index];
                if (grain.escapeSeconds > 0) {
                    continue;
                }
                const column = Math.floor(grain.x / CELL_SIZE);
                const row = Math.floor(grain.y / CELL_SIZE);
                for (
                    let nearColumn = column - 1;
                    nearColumn <= column + 1;
                    nearColumn++
                ) {
                    for (let nearRow = row - 1; nearRow <= row + 1; nearRow++) {
                        const cell = grid.get(cellKey(nearColumn, nearRow));
                        if (!cell) {
                            continue;
                        }
                        for (const otherIndex of cell) {
                            const other = grains[otherIndex];
                            if (
                                otherIndex > index &&
                                other.escapeSeconds === 0
                            ) {
                                separateGrains(grain, other);
                            }
                        }
                    }
                }
            }
            for (let index = 0; index < grains.length; index++) {
                const grain = grains[index];
                restOnFloor(grain, colliders);
                keepOutOfBlade(grain, wasAhead[index], colliders);
            }
        }
    }

    const stillInPlay: SnowGrain[] = [];
    for (let index = 0; index < grains.length; index++) {
        const grain = grains[index];
        const isOffThePage =
            grain.x < -grain.radius * 2 ||
            grain.x > colliders.pageWidth + grain.radius * 2;
        if (isOffThePage) {
            continue;
        }
        if (grain.escapeSeconds > 0) {
            grain.escapeSeconds -= elapsedSeconds;
            if (grain.escapeSeconds <= 0) {
                continue;
            }
        }
        const moved = Math.hypot(
            grain.x - startX[index],
            grain.y - startY[index]
        );
        grain.stillFrames = moved < STILL_DISTANCE ? grain.stillFrames + 1 : 0;
        stillInPlay.push(grain);
    }
    return stillInPlay;
}

/**
 * Grains filling a stretch of snow (from page x `left`, `width` CSS px wide,
 * a grain across, `depth` deep, its bottom at page y `floor`): the snow
 * there, woken into grains as something disturbs it. They are laid in the
 * tight, honeycomb packing settled snow takes, every other row shifted half a
 * grain, so neighbouring stretches interlock and the woken snow stands just
 * as it lay, with nothing left to settle. `spareArea` is snow left over from
 * the stretch before (less than a grain); returns the grains and what is left
 * over now.
 */
export function grainsFromSnow(
    left: number,
    width: number,
    depth: number,
    floor: number,
    radius: number,
    spareArea: number,
    random: () => number
): { grains: SnowGrain[]; spareArea: number } {
    const grainArea = snowGrainArea(radius);
    let area = width * depth + spareArea;
    const grains: SnowGrain[] = [];
    const rowHeight = radius * PACKED_ROW_RATIO;
    let row = 0;
    while (area >= grainArea) {
        area -= grainArea;
        const x = left + radius * (row % 2 === 0 ? 0.5 : 1.5);
        const y = floor - radius - row * rowHeight;
        grains.push({
            x,
            y,
            previousX: x,
            previousY: y,
            radius: radius * (0.97 + random() * 0.03),
            stillFrames: 0,
            escapeSeconds: 0,
        });
        row++;
    }
    return { grains, spareArea: area };
}

/**
 * The height of each row of grains in honeycomb packing, as a multiple of
 * their radius (the square root of 3).
 */
const PACKED_ROW_RATIO = Math.sqrt(3);

/**
 * How much lying snow (CSS px squared) one grain of `radius` stands for: the
 * space it takes up in honeycomb packing, a grain wide and a row tall. So
 * snow woken into grains stands exactly as high as it lay.
 */
export function snowGrainArea(radius: number): number {
    return 2 * radius * PACKED_ROW_RATIO * radius;
}
