import { looseSnowGravity } from '@/components/animations/Snowfall/contents';

/**
 * A piece of snow knocked or spilled off a letter, falling freely: a packed
 * clump or a speck of powder. It keeps the speed it left with, slowed by the
 * air (`drag`, per second) and pulled down by gravity.
 */
export interface LooseClump {
    x: number;
    y: number;
    /** CSS px per second. */
    velocityX: number;
    velocityY: number;
    radius: number;
    /**
     * How much snow it carries (CSS px squared), laid down exactly where it
     * settles, so snow moved about is never made or lost. Powder carries none.
     */
    area: number;
    opacity: number;
    drag: number;
    /** Whether it can settle on a letter; powder is too fine to build a pile. */
    settles: boolean;
    /**
     * Whether it has come down on the ground snow and is rolling along its
     * top, down any slope, until it comes to rest.
     */
    isRolling?: boolean;
    /** How long it has been rolling, in seconds. */
    rolledSeconds?: number;
    /** The surface it must not land back on until `graceUntilMs`, if any. */
    ignoredSurfaceId: number | null;
    graceUntilMs: number;
}

/** The radius of the round clump that holds `area` CSS px squared of snow. */
export function clumpRadius(area: number): number {
    return Math.min(3.2, Math.max(0.8, Math.sqrt(area / Math.PI)));
}

/** Moves a loose piece of snow on by `elapsedSeconds` under gravity and air drag. */
export function advanceLooseClump(
    clump: LooseClump,
    elapsedSeconds: number
): LooseClump {
    const dragFactor = Math.exp(-clump.drag * elapsedSeconds);
    const velocityX = clump.velocityX * dragFactor;
    const velocityY =
        clump.velocityY * dragFactor + looseSnowGravity * elapsedSeconds;
    return {
        ...clump,
        x: clump.x + velocityX * elapsedSeconds,
        y: clump.y + velocityY * elapsedSeconds,
        velocityX,
        velocityY,
    };
}
