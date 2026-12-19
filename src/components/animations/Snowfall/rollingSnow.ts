import { looseSnowGravity } from '@/components/animations/Snowfall/contents';
import { groundSnowDepthAt } from '@/components/animations/Snowfall/groundSnow';
import type { LooseClump } from '@/components/animations/Snowfall/looseSnow';
import type { SnowPile } from '@/components/animations/Snowfall/snowPile';

/**
 * How much of gravity's pull along a slope a rolling chunk feels: a solid
 * ball rolling without slipping accelerates at 5/7 of g sin(slope).
 */
const ROLLING_SHARE = 5 / 7;
/** Snow is sticky: how fast a rolling chunk loses speed to it, per second. */
const ROLLING_FRICTION = 3;
/**
 * A chunk comes to rest where the snow under it is flatter than this (drop per
 * CSS px) and it has all but stopped (CSS px per second).
 */
const RESTING_SLOPE = 0.35;
const RESTING_SPEED = 4;
/** How far either side (CSS px) the slope under a chunk is measured, past small lumps. */
const SLOPE_SPAN_PX = 3;
/** The longest a chunk keeps rolling (seconds) before snow's stickiness holds it. */
const LONGEST_ROLL_SECONDS = 3;

/**
 * A wall standing in the ground snow, such as the snow cleaner's blade: its
 * face at page `x`, `height` CSS px tall, facing the way of `heading` (-1 the
 * left, 1 the right). Snow in front of it cannot roll through it, and it
 * counts as that high when the slope is measured.
 */
export interface GroundWall {
    x: number;
    height: number;
    heading: -1 | 1;
}

/** How much of its speed a chunk keeps when it bounces off a wall. */
const WALL_BOUNCE = 0.2;

/**
 * What a rolling chunk does this step: rolls on (`rolling`, with its new
 * state), comes to rest where it is (`rested`) or rolls off the page's edge
 * (`gone`).
 */
export type RollOutcome =
    | { kind: 'rolling'; clump: LooseClump }
    | { kind: 'rested' }
    | { kind: 'gone' };

/** The height of the ground snow at `x`, or of a wall standing there. */
function surfaceHeightAt(
    ground: SnowPile,
    x: number,
    wall: GroundWall | null
): number {
    const isBehindFace = wall !== null && wall.heading * (x - wall.x) <= 0;
    if (wall && isBehindFace) {
        return Math.max(wall.height, groundSnowDepthAt(ground, x));
    }
    return groundSnowDepthAt(ground, x);
}

/**
 * How steeply the ground snow rises to the right at `x` (CSS px of depth per
 * CSS px), measured a few px either side so small lumps do not count. A wall
 * ahead counts as its full height, so snow beside it slopes away from it.
 */
export function groundSnowGradientAt(
    ground: SnowPile,
    x: number,
    wall: GroundWall | null = null
): number {
    return (
        (surfaceHeightAt(ground, x + SLOPE_SPAN_PX, wall) -
            surfaceHeightAt(ground, x - SLOPE_SPAN_PX, wall)) /
        (2 * SLOPE_SPAN_PX)
    );
}

/**
 * Rolls a chunk of snow along the top of the ground snow for `elapsedSeconds`,
 * as a chunk breaking off a berm tumbles down its face: gravity pulls it down
 * the slope, the snow's stickiness slows it, and it keeps to the surface. It
 * comes to rest at the foot of the slope, where the snow flattens out, or
 * once it has rolled a few seconds. `pageHeight` is where the bare ground lies
 * (page coordinates). A chunk in front of `wall` (the cleaner's blade) bounces
 * off it rather than rolling through.
 */
export function rollChunk(
    clump: LooseClump,
    ground: SnowPile,
    pageHeight: number,
    elapsedSeconds: number,
    wall: GroundWall | null = null
): RollOutcome {
    const gradient = groundSnowGradientAt(ground, clump.x, wall);
    const rolledSeconds = (clump.rolledSeconds ?? 0) + elapsedSeconds;
    const isAtRest =
        rolledSeconds > LONGEST_ROLL_SECONDS ||
        (Math.abs(gradient) < RESTING_SLOPE &&
            Math.abs(clump.velocityX) < RESTING_SPEED);
    if (isAtRest) {
        return { kind: 'rested' };
    }

    const downSlope = -gradient / Math.sqrt(1 + gradient * gradient);
    const acceleration = ROLLING_SHARE * looseSnowGravity * downSlope;
    let velocityX =
        (clump.velocityX + acceleration * elapsedSeconds) *
        Math.exp(-ROLLING_FRICTION * elapsedSeconds);
    let x = clump.x + velocityX * elapsedSeconds;
    if (wall) {
        const wasInFront = wall.heading * (clump.x - wall.x) > 0;
        const reachesFace =
            wall.heading * (x - wall.heading * clump.radius - wall.x) < 0;
        if (wasInFront && reachesFace) {
            x = wall.x + wall.heading * clump.radius;
            velocityX = wall.heading * Math.abs(velocityX) * WALL_BOUNCE;
        }
    }
    if (x < 0 || x >= ground.depth.length) {
        return { kind: 'gone' };
    }
    return {
        kind: 'rolling',
        clump: {
            ...clump,
            x,
            y: pageHeight - groundSnowDepthAt(ground, x) - clump.radius,
            velocityX,
            velocityY: 0,
            rolledSeconds,
        },
    };
}
