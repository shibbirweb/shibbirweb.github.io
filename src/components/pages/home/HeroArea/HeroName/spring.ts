export interface SpringState {
    /** Offset from the rest position, in pixels. */
    x: number;
    y: number;
    /** Velocity, in pixels per second. */
    velocityX: number;
    velocityY: number;
}

/** How hard the letter is pulled back home: higher snaps back faster. */
const stiffness = 260;
/** How quickly the wobble dies down: lower wobbles longer. */
const damping = 11;
/** Below this offset and speed, the letter counts as home. */
const restDistancePx = 0.3;
const restSpeedPx = 4;

/**
 * Advances a released letter's spring by `elapsedSeconds`: a damped spring
 * pulling it back to its rest position, so it overshoots and wobbles a few
 * times before settling. Semi-implicit Euler, which stays stable at the
 * frame rates it runs at.
 */
export function stepSpring(
    state: SpringState,
    elapsedSeconds: number
): SpringState {
    const accelerationX = -stiffness * state.x - damping * state.velocityX;
    const accelerationY = -stiffness * state.y - damping * state.velocityY;
    const velocityX = state.velocityX + accelerationX * elapsedSeconds;
    const velocityY = state.velocityY + accelerationY * elapsedSeconds;
    return {
        x: state.x + velocityX * elapsedSeconds,
        y: state.y + velocityY * elapsedSeconds,
        velocityX,
        velocityY,
    };
}

/** Whether a released letter has come to rest at home. */
export function isSpringAtRest(state: SpringState): boolean {
    return (
        Math.hypot(state.x, state.y) < restDistancePx &&
        Math.hypot(state.velocityX, state.velocityY) < restSpeedPx
    );
}

/**
 * How far a letter leans while it is pulled or wobbling, in degrees: it tips
 * the way it is moving horizontally, a little more the further it is pulled,
 * capped so it never turns over.
 */
export function leanDegrees(state: SpringState): number {
    const lean = state.x * 0.08 + state.velocityX * 0.01;
    return Math.max(-25, Math.min(25, lean));
}
