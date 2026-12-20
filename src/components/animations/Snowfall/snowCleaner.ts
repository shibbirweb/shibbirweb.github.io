import {
    cleanerBladeHeightMetres,
    cleanerBladeReachMetres,
    cleanerCallAverageDepthPx,
    cleanerCallVisibleDepthPx,
    cleanerCallWatchMs,
    cleanerEffortEasing,
    cleanerHeavySlowdown,
    cleanerStrokeSurge,
    cleanerWalkCycleMetres,
    cleanerFigureHeightMetres,
    cleanerHeightRatio,
    cleanerTurnTowardViewerDegrees,
    cleanerWalkSpeedMetres,
    maximumCleanerHeightPx,
    minimumCleanerHeightPx,
} from '@/components/animations/Snowfall/contents';

/**
 * A steady pseudo-random number in [0, 1) for a whole number: the same stroke
 * always gets the same strength, so his rhythm is uneven but not jittery.
 */
function strokeVariation(stroke: number): number {
    const value = Math.sin(stroke * 12.9898) * 43758.5453;
    return value - Math.floor(value);
}

/**
 * How fast he is going at this point of his stride, as a share of his
 * average pace: each step is a shove, so he surges as he drives off one foot
 * and eases as he brings the other through, some shoves stronger than others.
 */
export function strokePace(walkedMetres: number): number {
    const steps = (2 * walkedMetres) / cleanerWalkCycleMetres;
    const strength = 0.6 + 0.4 * strokeVariation(Math.floor(steps));
    return 1 + cleanerStrokeSurge * strength * Math.cos(2 * Math.PI * steps);
}

/** How far either side of his feet his body reaches, in metres, to keep him whole off screen. */
const BODY_REACH_METRES = 0.6;

/** Which way he walks along the page: -1 to the left, 1 to the right. */
export type CleanerHeading = -1 | 1;

/**
 * The snow cleaner on his round: he walks in from one edge of the page along
 * the ground at its foot, pushing a snow shovel ahead of him, and is done once
 * he has walked off the other edge. He comes in from the right and heads left
 * the first time, and from alternate sides after that. Kept in metres at his
 * own scale (`walkedMetres`), so his 3D figure's stride and the snow his
 * shovel moves stay in step whatever size he is drawn.
 */
export interface SnowCleaner {
    heading: CleanerHeading;
    /** Where his feet started, in CSS px from the page's left edge. */
    startX: number;
    /** Where his feet are once he is wholly off the far edge, in CSS px. */
    finishX: number;
    walkedMetres: number;
    /** His height on screen, in CSS px. */
    heightPx: number;
    /**
     * How hard he is working, 0 (an empty shovel) to 1 (a full, heavy load):
     * it slows his walk and bends him into the push.
     */
    effort: number;
}

/** His height on screen for a viewport this tall, within its bounds. */
export function cleanerHeightFor(viewportHeight: number): number {
    return Math.min(
        maximumCleanerHeightPx,
        Math.max(minimumCleanerHeightPx, viewportHeight * cleanerHeightRatio)
    );
}

/** CSS px per metre at his size. */
export function cleanerPixelsPerMetre(cleaner: SnowCleaner): number {
    return cleaner.heightPx / cleanerFigureHeightMetres;
}

/** How tall his snow pusher's blade stands on screen, in CSS px. */
export function cleanerBladeHeightPx(cleaner: SnowCleaner): number {
    return cleanerBladeHeightMetres * cleanerPixelsPerMetre(cleaner);
}

/**
 * How much of a metre along his way shows as sideways movement on screen: he
 * is turned a little toward the viewer, so a little less than all of it.
 */
function screenShare(): number {
    return Math.cos((cleanerTurnTowardViewerDegrees * Math.PI) / 180);
}

/** Where his feet are, in CSS px from the page's left edge. */
export function cleanerX(cleaner: SnowCleaner): number {
    return (
        cleaner.startX +
        cleaner.heading *
            cleaner.walkedMetres *
            screenShare() *
            cleanerPixelsPerMetre(cleaner)
    );
}

/** Where his shovel's blade meets the ground, in CSS px: a reach ahead of his feet. */
export function cleanerBladeX(cleaner: SnowCleaner): number {
    return (
        cleanerX(cleaner) +
        cleaner.heading *
            cleanerBladeReachMetres *
            screenShare() *
            cleanerPixelsPerMetre(cleaner)
    );
}

/**
 * A cleaner standing just off the edge of a page `width` wide that he walks
 * in from (the right when heading left, the left when heading right).
 */
export function createSnowCleaner(
    width: number,
    viewportHeight: number,
    heading: CleanerHeading
): SnowCleaner {
    const heightPx = cleanerHeightFor(viewportHeight);
    const bodyReach =
        (BODY_REACH_METRES * heightPx) / cleanerFigureHeightMetres;
    return {
        heading,
        startX: heading === -1 ? width + bodyReach : -bodyReach,
        finishX: heading === -1 ? -bodyReach : width + bodyReach,
        walkedMetres: 0,
        heightPx,
        effort: 0,
    };
}

/**
 * Walks him on by `elapsedSeconds` under a load of `loadShare` (0 empty, 1 or
 * more full): the heavier it is, the harder he works and the slower he goes,
 * his effort easing toward the load rather than jumping.
 */
export function advanceSnowCleaner(
    cleaner: SnowCleaner,
    elapsedSeconds: number,
    loadShare: number
): SnowCleaner {
    const targetEffort = Math.min(1, Math.max(0, loadShare));
    const easing = 1 - Math.exp(-cleanerEffortEasing * elapsedSeconds);
    const effort = cleaner.effort + (targetEffort - cleaner.effort) * easing;
    const speed =
        cleanerWalkSpeedMetres *
        (1 - cleanerHeavySlowdown * effort) *
        strokePace(cleaner.walkedMetres);
    return {
        ...cleaner,
        effort,
        walkedMetres: cleaner.walkedMetres + speed * elapsedSeconds,
    };
}

/** Whether he has walked wholly off the far edge, and his round is over. */
export function isCleanerGone(cleaner: SnowCleaner): boolean {
    return cleaner.heading * (cleanerX(cleaner) - cleaner.finishX) > 0;
}

/**
 * Whether the snow on the ground, `averageDepthPx` deep on average, calls him
 * out: deep enough that he comes at once, or plain to see and watched for
 * `watchedMs` (how long the foot of the page has been in view without a
 * break) long enough, so snow lying at the foot of any page brings him while
 * someone is looking at it, however long the page.
 */
export function isGroundSnowDue(
    averageDepthPx: number,
    watchedMs: number
): boolean {
    if (averageDepthPx >= cleanerCallAverageDepthPx) {
        return true;
    }
    return (
        averageDepthPx >= cleanerCallVisibleDepthPx &&
        watchedMs >= cleanerCallWatchMs
    );
}

/**
 * Whether page x lies in the stretch just ahead of his blade (at `bladeX`)
 * that has been woken into grains but not reached yet: from the blade up to
 * `wakeColumn`, the next column to wake. Snow landing there joins the heap he
 * is about to push. Snow landing behind the blade, on ground he has already
 * cleared, is not in it, and settles there as usual.
 */
export function isWokenAheadOfBlade(
    x: number,
    bladeX: number,
    wakeColumn: number,
    heading: CleanerHeading
): boolean {
    const ahead = heading * (x - bladeX);
    const wokenReach = heading * (wakeColumn - bladeX);
    return ahead > 0 && ahead < wokenReach;
}
