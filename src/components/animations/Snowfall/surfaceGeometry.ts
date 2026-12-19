/**
 * Where a surface (a letter's box) is on screen right now: its resting
 * top-left corner in the viewport, and the pose it is pulled into, a
 * translation and a rotation about its transform origin (in box px), as CSS
 * `translate(offset) rotate(rotation)` with that origin would place it.
 */
export interface SurfaceFrame {
    left: number;
    top: number;
    width: number;
    height: number;
    originX: number;
    originY: number;
    offsetX: number;
    offsetY: number;
    rotationRadians: number;
}

export interface Point {
    x: number;
    y: number;
}

export interface Bounds {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

/** A point in the box's own coordinates, moved to where it shows on screen. */
export function toViewportPoint(
    frame: SurfaceFrame,
    localX: number,
    localY: number
): Point {
    const cosine = Math.cos(frame.rotationRadians);
    const sine = Math.sin(frame.rotationRadians);
    const fromOriginX = localX - frame.originX;
    const fromOriginY = localY - frame.originY;
    return {
        x:
            frame.left +
            frame.originX +
            frame.offsetX +
            fromOriginX * cosine -
            fromOriginY * sine,
        y:
            frame.top +
            frame.originY +
            frame.offsetY +
            fromOriginX * sine +
            fromOriginY * cosine,
    };
}

/** A point on screen, in the box's own (unrotated) coordinates. */
export function toLocalPoint(
    frame: SurfaceFrame,
    viewportX: number,
    viewportY: number
): Point {
    const cosine = Math.cos(frame.rotationRadians);
    const sine = Math.sin(frame.rotationRadians);
    const fromOriginX = viewportX - frame.left - frame.originX - frame.offsetX;
    const fromOriginY = viewportY - frame.top - frame.originY - frame.offsetY;
    return {
        x: frame.originX + fromOriginX * cosine + fromOriginY * sine,
        y: frame.originY - fromOriginX * sine + fromOriginY * cosine,
    };
}

/**
 * A screen rectangle sure to hold the box in any rotation: its centre, padded
 * by half its diagonal plus `padding`.
 */
export function frameBounds(frame: SurfaceFrame, padding: number): Bounds {
    const centre = toViewportPoint(frame, frame.width / 2, frame.height / 2);
    const reach = Math.hypot(frame.width, frame.height) / 2 + padding;
    return {
        left: centre.x - reach,
        top: centre.y - reach,
        right: centre.x + reach,
        bottom: centre.y + reach,
    };
}

export function isInsideBounds(bounds: Bounds, x: number, y: number): boolean {
    return (
        x >= bounds.left &&
        x <= bounds.right &&
        y >= bounds.top &&
        y <= bounds.bottom
    );
}

export function boundsOverlap(first: Bounds, second: Bounds): boolean {
    return (
        first.left < second.right &&
        first.right > second.left &&
        first.top < second.bottom &&
        first.bottom > second.top
    );
}
