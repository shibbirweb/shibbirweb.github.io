/** Page area (CSS px squared) per snowflake: lower means a heavier fall. */
export const areaPerFlake = 14000;

/**
 * Flake count bounds for the whole page's fall, so a short page still gets
 * some snow and a very long one no more than the loop can carry (it then falls
 * a little thinner).
 */
export const minimumFlakeCount = 24;
export const maximumFlakeCount = 1400;

/** Flake radius range in CSS px. */
export const minimumFlakeRadius = 0.8;
export const maximumFlakeRadius = 3.2;

/** Fall speed range in CSS px per second; larger (nearer) flakes fall faster. */
export const minimumFallSpeed = 18;
export const maximumFallSpeed = 64;

/** Sideways drift every flake shares, in CSS px per second (a light breeze). */
export const breezeSpeed = 6;

/**
 * Air (CSS px) above the top of the page, where the snow comes from, and below
 * its end, where it falls away before starting again in the sky.
 */
export const snowAirMarginPx = 140;

/**
 * How much of the page's scroll speed the air picks up: a fast scroll stirs
 * the snow, which drifts with it and swirls a little, then settles back into
 * its fall.
 */
export const scrollAirCarry = 0.08;

/** How fast the stirred air calms once the scroll stops, per second. */
export const scrollAirCalming = 2.5;

/** The fastest the stirred air moves (CSS px per second), however hard the scroll. */
export const maximumAirLiftSpeed = 80;

/** How often (ms) the loop checks whether the page has grown or shrunk. */
export const pageHeightCheckMs = 500;

/** Longest frame step the loop simulates, so a stalled tab never jumps flakes. */
export const maximumFrameStepMs = 100;

/** Downward pull on snow knocked or spilled off a letter, in CSS px per second squared. */
export const looseSnowGravity = 900;

/**
 * Air drag on loose snow, per second: how fast it loses the speed it was
 * thrown with. Packed clumps cut through the air; the fine powder that breaks
 * off around them is slowed far more, so it drifts down after them.
 */
export const clumpDrag = 1.4;
export const powderDrag = 4;

/** Specks of powder that break off around each clump shaken loose. */
export const powderPerClump = 3;

/** Most loose clumps in the air at once, so a hard shake cannot flood the loop. */
export const maximumLooseClumpCount = 500;

/**
 * How steep a pile of snow can stand: the most a 1px column of snow may rise
 * above its neighbour before snow slides down onto it. Snow's grains stick
 * together, so it stands steeper than dry sand's 1 (45 degrees): about 58.
 */
export const snowReposeStepPx = 1.6;

/** How much snow clings at the edge of a letter before the rest spills over. */
export const snowEdgeHoldPx = 2;

/**
 * How much of the snow just inside a letter's rim the rim holds on to (0 to
 * 1): snow sticks to itself, so a cap stands up to the very edge, like a
 * pillow, rather than sloping down to it like a sand heap.
 */
export const snowRimCohesion = 0.7;

/**
 * How round a cap of snow lies: the most a 1px column of it may stand deeper
 * than the average of its neighbours (CSS px). Lower is rounder; it is what
 * turns a pointed heap into a dome over a narrow top and an even blanket over
 * a broad one.
 */
export const snowCapCurvaturePx = 0.03;

/**
 * A step in a letter's ink taller than this (CSS px) parts its snow into
 * separate caps, which are not rounded into each other.
 */
export const snowCapCliffPx = 3;

/** The deepest a pile may grow, as a share of the letter's box height. */
export const maximumPileDepthRatio = 0.14;

/**
 * The mound a landing flake leaves: its half-width and its peak height, as
 * multiples of the flake's radius (generous, so the name whitens within a
 * minute or two rather than an hour), never smaller than the floors. Wide and
 * low, so each flake adds a dusting to the layer rather than a bump on it.
 */
export const landedMoundSpreadRatio = 6;
export const landedMoundHeightRatio = 0.75;
export const minimumMoundHalfWidthPx = 3;
export const minimumMoundHeightPx = 1.2;

/** Snow set loose from one column falls as a clump once this much (CSS px squared) has gathered. */
export const snowClumpArea = 5;

/**
 * How hard a letter can be shaken (its acceleration, in CSS px per second
 * squared) before its snow loses its grip, and over what further range the
 * shedding builds to its full rate.
 */
export const snowGripAcceleration = 2600;
export const snowShedAccelerationRange = 9000;

/** How far a letter can lean (degrees) before its snow starts to slide off, and over what range. */
export const snowGripTiltDegrees = 12;
export const snowShedTiltRange = 12;

/** The share of a pile shed per second at full shaking. */
export const maximumShedRatePerSecond = 9;

/** How long snow shaken off a letter ignores that letter, so it cannot land straight back. */
export const shedLandingGraceMs = 350;

/**
 * Most flakes that can rest on a letter's inner ledges (edges facing up below
 * its top, such as inside the curves of an S or an e, reached from the side).
 */
export const maximumLedgeGrains = 60;

/** How far (CSS px) a letter moved onto snow pushes it aside to find open air. */
export const pushOutReachPx = 48;

/**
 * How much of its sideways speed a clump keeps when it strikes the side of a
 * letter and bounces back (snow is soft, so very little).
 */
export const wallBounce = 0.25;

/** The deepest the snow on the ground at the foot of the page may drift (CSS px). */
export const maximumGroundDepthPx = 48;

/**
 * How steep a drift on the ground can stand, per 1px column: gentler than on
 * the letters, so the ground snow lies in soft, rolling drifts.
 */
export const groundReposeStepPx = 0.3;

/**
 * The mound a flake leaves on the ground, as multiples of its radius: far
 * wider and a little taller than on a letter, so the ground whitens within
 * minutes of the snow first reaching it, in an even layer rather than a row of
 * separate bumps.
 */
export const groundMoundSpreadRatio = 14;
export const groundMoundHeightRatio = 1.4;

/**
 * Ground snow this deep on average (CSS px) brings the snow cleaner out at
 * once, when the foot of the page is on screen to see him.
 */
export const cleanerCallAverageDepthPx = 10;

/**
 * Thinner snow, at least this deep on average (CSS px) so it is plain to see,
 * brings him out too once the foot of the page has been in view for
 * `cleanerCallWatchMs` without a break. On a long page (an article) the snow
 * reaches the ground late and thinner, so it may never pile to
 * `cleanerCallAverageDepthPx` while someone is looking at it.
 */
export const cleanerCallVisibleDepthPx = 3;
export const cleanerCallWatchMs = 6000;

/** After he has cleared the ground, how long (ms) before he may come again. */
export const cleanerRestMs = 120000;

/** His height on screen: this share of the viewport's height, within bounds (CSS px). */
export const cleanerHeightRatio = 0.13;
export const minimumCleanerHeightPx = 84;
export const maximumCleanerHeightPx = 120;

/**
 * How fast he walks while pushing, in metres per second at his own scale: a
 * little slower than a stroll, as pushing a loaded shovel is.
 */
export const cleanerWalkSpeedMetres = 0.7;

/** How far one full cycle of his walk (two steps) carries him, in metres. */
export const cleanerWalkCycleMetres = 1.27;

/**
 * He pushes in strokes, a shove with each step: his pace surges and eases by
 * up to this share either side of its average, each stroke a little
 * different from the last.
 */
export const cleanerStrokeSurge = 0.45;

/**
 * His figure's measurements, in metres at his own scale: his height in his
 * beanie, how far ahead of his feet his snow pusher's blade scrapes the
 * ground, and how tall that blade is (snow piles against it no higher).
 */
export const cleanerFigureHeightMetres = 1.85;
export const cleanerBladeReachMetres = 1.22;
export const cleanerBladeHeightMetres = 0.38;

/**
 * How far he is turned toward the viewer from walking straight across the
 * screen (degrees): a three-quarter view, so he and his shovel read as 3D.
 */
export const cleanerTurnTowardViewerDegrees = 25;

/**
 * How heavy his load feels: the snow in the berm ahead of his blade, as a
 * share of this much (the blade's height times the berm's reach) counts as a
 * full load. Under it he slows by up to `cleanerHeavySlowdown` of his pace and
 * leans hard into the push; his effort eases in and out at
 * `cleanerEffortEasing` per second as the load builds or spills.
 */
export const cleanerFullLoadShare = 0.5;
export const cleanerHeavySlowdown = 0.55;
export const cleanerEffortEasing = 1.5;

/**
 * A measure of the snow he pushes ahead of his blade, as a share of his
 * height: a load filling the blade's height over this reach counts toward his
 * effort (see `cleanerFullLoadShare`).
 */
export const shovelledSnowReachRatio = 0.9;

/**
 * Where his 3D files are served from: the figure and its walk (both CC0; see
 * public/models/snow-cleaner/CREDITS.txt). His snow pusher is built in code.
 */
export const snowCleanerModelUrls = {
    figure: '/models/snow-cleaner/figure.glb',
    walk: '/models/snow-cleaner/walk.glb',
};
