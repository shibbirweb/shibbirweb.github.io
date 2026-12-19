import { maximumPileDepthRatio } from '@/components/animations/Snowfall/contents';
import type {
    EffectSurface,
    SurfaceShape,
} from '@/components/animations/PageEffects/effectSurfaces';
import { topProfileOf } from '@/components/animations/Snowfall/surfaceShape';
import {
    createSnowPile,
    type SnowPile,
} from '@/components/animations/Snowfall/snowPile';
import {
    boundsOverlap,
    frameBounds,
    type Bounds,
    type SurfaceFrame,
} from '@/components/animations/Snowfall/surfaceGeometry';

/** How fast the measured velocity follows the surface's moves, per second. */
const VELOCITY_SMOOTHING = 25;
/** How fast a measured shake dies away once the surface calms, per second. */
const SHAKE_DECAY = 8;

/**
 * A flake resting on one of a letter's inner ledges, in the letter's own
 * coordinates, so it rides along when the letter moves.
 */
export interface LedgeGrain {
    x: number;
    y: number;
    radius: number;
}

/** What the snowfall loop keeps about one surface between frames. */
export interface TrackedSurface {
    id: number;
    surface: EffectSurface;
    /** Its solid body, which snow collides with. */
    shape: SurfaceShape | null;
    /** The snow lying along its top. */
    pile: SnowPile | null;
    /** Single flakes resting on ledges below its top. */
    ledgeGrains: LedgeGrain[];
    boxWidth: number;
    boxHeight: number;
    /** Resting top-left corner in document coordinates, once measured. */
    restLeft: number;
    restTop: number;
    hasRestPosition: boolean;
    frame: SurfaceFrame;
    bounds: Bounds;
    isVisible: boolean;
    /** Smoothed velocity of the pose, in CSS px per second. */
    velocityX: number;
    velocityY: number;
    /** Recent acceleration of the pose, in CSS px per second squared. */
    shake: number;
    rotationDegrees: number;
}

export function createTrackedSurface(
    id: number,
    surface: EffectSurface
): TrackedSurface {
    return {
        id,
        surface,
        shape: null,
        pile: null,
        ledgeGrains: [],
        boxWidth: 0,
        boxHeight: 0,
        restLeft: 0,
        restTop: 0,
        hasRestPosition: false,
        frame: {
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            originX: 0,
            originY: 0,
            offsetX: 0,
            offsetY: 0,
            rotationRadians: 0,
        },
        bounds: { left: 0, top: 0, right: 0, bottom: 0 },
        isVisible: false,
        velocityX: 0,
        velocityY: 0,
        shake: 0,
        rotationDegrees: 0,
    };
}

function readTransformOrigin(
    element: HTMLElement,
    boxWidth: number,
    boxHeight: number
): [number, number] {
    const [originX, originY] = getComputedStyle(element)
        .transformOrigin.split(' ')
        .map((value) => parseFloat(value));
    return [
        Number.isFinite(originX) ? originX : boxWidth / 2,
        Number.isFinite(originY) ? originY : boxHeight / 2,
    ];
}

/**
 * Reads where the surface is this frame and how it is moving. Its resting
 * position is measured whenever it is at rest (exact then, as it has no
 * transform) and remembered while it is pulled away. Its solid shape, and so
 * a fresh, empty pile, is read again whenever its box changes size.
 */
export function updateTrackedSurface(
    tracked: TrackedSurface,
    elapsedSeconds: number,
    viewport: Bounds
): void {
    const { element } = tracked.surface;
    const boxWidth = element.offsetWidth;
    const boxHeight = element.offsetHeight;
    if (!boxWidth || !boxHeight) {
        tracked.isVisible = false;
        return;
    }

    const pose = tracked.surface.readPose();
    const isAtRest =
        pose.offsetX === 0 && pose.offsetY === 0 && pose.rotationDegrees === 0;
    if (isAtRest || !tracked.hasRestPosition) {
        const rect = element.getBoundingClientRect();
        tracked.restLeft =
            rect.left + window.scrollX - (isAtRest ? 0 : pose.offsetX);
        tracked.restTop =
            rect.top + window.scrollY - (isAtRest ? 0 : pose.offsetY);
        tracked.hasRestPosition = isAtRest;
    }

    if (boxWidth !== tracked.boxWidth || boxHeight !== tracked.boxHeight) {
        tracked.boxWidth = boxWidth;
        tracked.boxHeight = boxHeight;
        tracked.shape = tracked.surface.readShape();
        tracked.pile = tracked.shape
            ? createSnowPile(
                  topProfileOf(tracked.shape),
                  boxHeight * maximumPileDepthRatio
              )
            : null;
        tracked.ledgeGrains = [];
        const [originX, originY] = readTransformOrigin(
            element,
            boxWidth,
            boxHeight
        );
        tracked.frame.originX = originX;
        tracked.frame.originY = originY;
    }

    if (elapsedSeconds > 0) {
        const rawVelocityX =
            (pose.offsetX - tracked.frame.offsetX) / elapsedSeconds;
        const rawVelocityY =
            (pose.offsetY - tracked.frame.offsetY) / elapsedSeconds;
        const follow = 1 - Math.exp(-VELOCITY_SMOOTHING * elapsedSeconds);
        const nextVelocityX =
            tracked.velocityX + (rawVelocityX - tracked.velocityX) * follow;
        const nextVelocityY =
            tracked.velocityY + (rawVelocityY - tracked.velocityY) * follow;
        const acceleration =
            Math.hypot(
                nextVelocityX - tracked.velocityX,
                nextVelocityY - tracked.velocityY
            ) / elapsedSeconds;
        tracked.shake = Math.max(
            acceleration,
            tracked.shake * Math.exp(-SHAKE_DECAY * elapsedSeconds)
        );
        tracked.velocityX = nextVelocityX;
        tracked.velocityY = nextVelocityY;
    }

    tracked.rotationDegrees = pose.rotationDegrees;
    tracked.frame.left = tracked.restLeft - window.scrollX;
    tracked.frame.top = tracked.restTop - window.scrollY;
    tracked.frame.width = boxWidth;
    tracked.frame.height = boxHeight;
    tracked.frame.offsetX = pose.offsetX;
    tracked.frame.offsetY = pose.offsetY;
    tracked.frame.rotationRadians = (pose.rotationDegrees * Math.PI) / 180;
    tracked.bounds = frameBounds(tracked.frame, 8);
    tracked.isVisible = boundsOverlap(tracked.bounds, viewport);
}
