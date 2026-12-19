import {
    groundReposeStepPx,
    maximumGroundDepthPx,
} from '@/components/animations/Snowfall/contents';
import {
    createSnowPile,
    settleSnowPile,
    type SnowPile,
} from '@/components/animations/Snowfall/snowPile';

/**
 * The snow lying on the ground at the foot of the page: a pile on flat ground
 * (every column's ground at y 0, the snow rising above it), one column per CSS
 * px of the page's width. Every flake that falls the length of the page ends
 * up here.
 */
export function createGroundSnow(width: number): SnowPile {
    return createSnowPile(
        new Float32Array(Math.max(1, Math.round(width))),
        maximumGroundDepthPx
    );
}

/** The same ground snow stretched or squeezed to a new page width. */
export function resizeGroundSnow(ground: SnowPile, width: number): SnowPile {
    const resized = createGroundSnow(width);
    const scale = ground.depth.length / resized.depth.length;
    for (let column = 0; column < resized.depth.length; column++) {
        resized.depth[column] =
            ground.depth[
                Math.min(ground.depth.length - 1, Math.floor(column * scale))
            ];
    }
    return resized;
}

/** How deep the ground snow lies at `x` (CSS px), clamped to the page's width. */
export function groundSnowDepthAt(ground: SnowPile, x: number): number {
    const column = Math.min(
        ground.depth.length - 1,
        Math.max(0, Math.floor(x))
    );
    return ground.depth[column];
}

/**
 * One settling step for the ground snow, into gentle drifts. The page's sides
 * are walls, so snow banks against them rather than spilling off. No snow
 * slides across `barrier` (the edge of a stretch woken into grains, whose
 * snow is not lying there any more), if one is given.
 */
export function settleGroundSnow(
    ground: SnowPile,
    barrier: number | null = null
): void {
    settleSnowPile(
        ground,
        groundReposeStepPx,
        maximumGroundDepthPx,
        0,
        barrier
    );
}

/**
 * Adds `area` (CSS px squared) of snow to the ground, spread evenly over the
 * `width` columns centred on page `x` (as a grain of snow comes to rest and
 * goes back to being lying snow).
 */
export function addSnowToGround(
    ground: SnowPile,
    x: number,
    area: number,
    width: number
): void {
    const first = Math.floor(x - width / 2);
    for (let column = first; column < first + width; column++) {
        if (column < 0 || column >= ground.depth.length) {
            continue;
        }
        ground.depth[column] = Math.min(
            ground.maximumDepth,
            ground.depth[column] + area / width
        );
    }
}
