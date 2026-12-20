import type { CleanerFigure } from '@/components/animations/Snowfall/cleanerFigure';
import {
    cleanerFullLoadShare,
    cleanerRestMs,
    shovelledSnowReachRatio,
    clumpDrag,
    maximumAirLiftSpeed,
    maximumFrameStepMs,
    maximumLooseClumpCount,
    powderDrag,
    powderPerClump,
    scrollAirCalming,
    scrollAirCarry,
    shedLandingGraceMs,
    maximumGroundDepthPx,
    pageHeightCheckMs,
    snowCapCliffPx,
    snowCapCurvaturePx,
    snowEdgeHoldPx,
    snowReposeStepPx,
    snowRimCohesion,
    wallBounce,
} from '@/components/animations/Snowfall/contents';
import {
    addSnowToGround,
    createGroundSnow,
    groundSnowDepthAt,
    resizeGroundSnow,
    settleGroundSnow,
} from '@/components/animations/Snowfall/groundSnow';
import {
    advanceSnowCleaner,
    cleanerBladeHeightPx,
    cleanerBladeX,
    cleanerX,
    createSnowCleaner,
    isCleanerGone,
    isGroundSnowDue,
    isWokenAheadOfBlade,
    type CleanerHeading,
    type SnowCleaner,
} from '@/components/animations/Snowfall/snowCleaner';
import {
    GROUND_SNOW_OUTLINE,
    runBaseY,
    runTopY,
    snowRuns,
    traceSnowRun,
    traceSnowRunTop,
} from '@/components/animations/Snowfall/drawSnowPile';
import {
    advanceFlake,
    createFlake,
    firstFallY,
    flakeCountForColumn,
    flakeX,
    skyFlakeY,
    snowColumnFor,
    type RandomSource,
    type SnowColumn,
    type Snowflake,
} from '@/components/animations/Snowfall/flakes';
import {
    advanceLooseClump,
    clumpRadius,
    type LooseClump,
} from '@/components/animations/Snowfall/looseSnow';
import {
    rollChunk,
    type GroundWall,
} from '@/components/animations/Snowfall/rollingSnow';
import {
    landedFlake,
    restedChunk,
    settleFlake,
    settlingOpacity,
    unsettledArea,
    type SettlingFlake,
} from '@/components/animations/Snowfall/settlingSnow';
import { shedRatePerSecond } from '@/components/animations/Snowfall/snowGrip';
import { createSnowSprite } from '@/components/animations/Snowfall/snowSprites';
import {
    grainsFromSnow,
    snowGrainArea,
    stepGrains,
    type SnowGrain,
} from '@/components/animations/Snowfall/granularSnow';
import { canvasDrawingSize } from '@/components/animations/Snowfall/canvasDrawingSize';
import {
    hasInk,
    pileArea,
    roundSnowPile,
    settleSnowPile,
    shedSnowPile,
    snowTopY,
    type SnowClump,
    type SnowPile,
} from '@/components/animations/Snowfall/snowPile';
import {
    getEffectSurfaces,
    type EffectSurface,
} from '@/components/animations/PageEffects/effectSurfaces';
import {
    collideWithSurface,
    type LandingMode,
} from '@/components/animations/Snowfall/surfaceCollision';
import {
    isInsideBounds,
    toLocalPoint,
    toViewportPoint,
    type Bounds,
} from '@/components/animations/Snowfall/surfaceGeometry';
import {
    createTrackedSurface,
    updateTrackedSurface,
    type LedgeGrain,
    type TrackedSurface,
} from '@/components/animations/Snowfall/trackedSurface';

export interface SnowfallControls {
    /** Re-reads the snow colours from the canvas's CSS (after a theme change). */
    refreshColors: () => void;
    /** Stops the loop and removes every listener. */
    stop: () => void;
}

interface SnowColors {
    flakeFill: string;
    flakeEdge: string;
    pileFill: string;
    pileShade: string;
    pileShadow: string;
    /** A soft outline along the top of the snow on the ground (transparent where none is needed). */
    groundRim: string;
    /** The soft shadow beneath a white flake (transparent where none is needed). */
    flakeShadow: string;
}

/**
 * What became of a piece of snow moving through the letters: missed them,
 * came down on one's snow (`landed`, on `surfaceId` at its own `x`, to settle
 * in there), came to rest some other way (`settled`), or was stopped or
 * pushed and ends up at screen point (`x`, `y`) instead (`deflected`).
 */
type SnowContact =
    | { kind: 'clear' }
    | { kind: 'landed'; surfaceId: number; x: number }
    | { kind: 'settled' }
    | { kind: 'deflected'; x: number; y: number };

interface SnowSprites {
    flake: HTMLCanvasElement | null;
    clump: HTMLCanvasElement | null;
    /**
     * The soft shadow just beneath a white flake that keeps it visible on a
     * pale page (null where none is needed).
     */
    flakeShadow: HTMLCanvasElement | null;
    /** A grain's shaded underside, drawn beneath its lit top. */
    grainShade: HTMLCanvasElement | null;
}

// Sharp enough on retina screens; more only costs fill rate for tiny dots.
const MAXIMUM_PIXEL_RATIO = 2;
/** How fast snow spilling over an edge leaves it, sideways, in CSS px per second. */
const SPILL_SPEED = 24;
/** Random spread in the speed of shaken-off snow, in CSS px per second. */
const SHED_SCATTER = 70;
/**
 * Most flakes settling at once; past it, a newly landed one merges straight
 * away, so a long, heavy fall cannot slow the loop.
 */
const MAXIMUM_SETTLING_FLAKES = 800;
/**
 * The white-flake shadow on a pale page: how much wider than the flake it
 * spreads, and how far below its centre it falls (a share of its radius).
 */
const FLAKE_SHADOW_SPREAD = 1.35;
const FLAKE_SHADOW_DROP = 0.35;
/** A settling flake's halo, a little beyond its radius: crisp, in contact. */
const SETTLING_HALO = 1.3;
/** The radius of the grains snow wakes into where the blade disturbs it (CSS px). */
const GRAIN_RADIUS = 1.5;
/** Columns of lying snow woken into each stack of grains: about a grain wide. */
const GRAIN_COLUMN_WIDTH = 3;
/**
 * How far ahead of the blade lying snow wakes into grains, as a share of his
 * height: well before the pile he pushes reaches it, so the pile always meets
 * grains, never lying snow it would slide up onto.
 */
const WAKE_AHEAD_RATIO = 0.8;
/** Frames a grain must lie still before it goes back to being lying snow. */
const GRAIN_REST_FRAMES = 20;
/**
 * How far clear of the blade (a share of his height) a grain must be to go
 * back to lying snow: the pile he is pushing stays alive.
 */
const GRAIN_REST_CLEARANCE = 1.2;
/** A grain's soft halo, a little beyond its radius, so neighbours merge into one mass. */
const GRAIN_HALO = 1.6;
/** Grains moving slower than this (CSS px per step) are lying or creeping, not flying. */
const SETTLED_GRAIN_SPEED = 0.4;
/** A grain still for fewer frames than this counts as moving: part of the pile being pushed. */
const PUSHED_GRAIN_STILL_FRAMES = 10;
/**
 * Grains piled above the blade within this many blade-heights ahead of it
 * escape round its ends, at this rate each (per second).
 */
const GRAIN_ESCAPE_REACH = 2;
const GRAIN_ESCAPE_RATE = 3;
/** How long a grain escaping round the blade's ends takes to go (seconds). */
const GRAIN_ESCAPE_SECONDS = 0.6;
/**
 * Rounding steps a letter's snow takes each frame: enough that a freshly
 * landed flake melts into the cap's curve within a second or so.
 */
const SNOW_ROUNDING_PASSES = 3;
/** How many times a piece of snow pushed out of one letter is checked against the rest. */
const MAXIMUM_COLLISION_PASSES = 3;
/** Powder bursts wider than the clump it breaks from. */
const POWDER_SCATTER = 120;
/**
 * A flake's soft halo reaches this many times its radius, a little further
 * for near flakes, which are more out of focus.
 */
const FLAKE_HALO = 2.2;
const NEAR_FLAKE_EXTRA_HALO = 0.8;
const CLUMP_HALO = 1.5;
/** Blur and drop (CSS px) of the soft shadow a pile casts on its letter. */
const PILE_SHADOW_BLUR = 3;
const PILE_SHADOW_DROP = 1;

function readColor(style: CSSStyleDeclaration, name: string, fallback: string) {
    return style.getPropertyValue(name).trim() || fallback;
}

function readSnowColors(canvas: HTMLCanvasElement): SnowColors {
    const style = getComputedStyle(canvas);
    return {
        flakeFill: readColor(style, '--snowflake-fill', '#ffffff'),
        flakeEdge: readColor(style, '--snowflake-edge', 'transparent'),
        pileFill: readColor(style, '--snowpile-fill', '#ffffff'),
        pileShade: readColor(style, '--snowpile-shade', '#dbe4ee'),
        pileShadow: readColor(style, '--snowpile-shadow', 'rgba(0, 0, 0, 0.3)'),
        groundRim: readColor(style, '--snowground-rim', 'transparent'),
        flakeShadow: readColor(style, '--snowflake-shadow', 'transparent'),
    };
}

function createSnowSprites(colors: SnowColors): SnowSprites {
    const edge = colors.flakeEdge === 'transparent' ? null : colors.flakeEdge;
    return {
        flake: createSnowSprite({
            fill: colors.flakeFill,
            edge,
            coreStop: 0.3,
        }),
        clump: createSnowSprite({
            fill: colors.pileFill,
            edge: null,
            coreStop: 0.55,
        }),
        grainShade: createSnowSprite({
            fill: colors.pileShade,
            edge: null,
            coreStop: 0.5,
        }),
        flakeShadow:
            colors.flakeShadow === 'transparent'
                ? null
                : createSnowSprite({
                      fill: colors.flakeShadow,
                      edge: null,
                      coreStop: 0.25,
                  }),
    };
}

/**
 * Lets it snow on `canvas`, which is expected to cover the viewport. The snow
 * falls through the page's own air (it is kept in page coordinates and only
 * drawn on the screen-sized canvas): scrolling moves it with the page, and it
 * reaches a part of the page only by falling there from the top. Any flakes
 * that touch the top of a
 * registered snow surface (the hero name's letters) settle there and build up
 * into piles, which move with the letter. Shaking or tipping a letter knocks
 * its snow loose to fall under gravity, onto other letters or off the screen.
 * The canvas is sized to the window (and resized with it) and the loop pauses
 * while the tab is hidden. Colours come from the canvas's `--snowflake-*` and
 * `--snowpile-*` custom properties.
 */
export function startSnowfall(
    canvas: HTMLCanvasElement,
    figureCanvas: HTMLCanvasElement | null = null,
    random: RandomSource = Math.random
): SnowfallControls {
    const context = canvas.getContext('2d');
    if (!context) {
        return { refreshColors: () => {}, stop: () => {} };
    }

    let width = 0;
    let height = 0;
    let flakes: Snowflake[] = [];
    let looseClumps: LooseClump[] = [];
    /** Flakes and chunks that have come down and are settling into the snow. */
    let settlingFlakes: SettlingFlake[] = [];
    let colors = readSnowColors(canvas);
    let sprites = createSnowSprites(colors);
    let pixelRatio = 1;
    /** The page's scroll position this frame, to turn page points into screen ones. */
    let pageScrollY = window.scrollY;
    let lastScrollY = window.scrollY;
    let column: SnowColumn = snowColumnFor(0, 0);
    /** The page's full scroll height: its foot is the ground the snow lands on. */
    let pageHeight = 0;
    let ground = createGroundSnow(0);
    /**
     * The snow's surface as it stands: the ground snow, with the heap the
     * cleaner is pushing on top of it while he is out. Falling snow lands on
     * it, chunks roll on it, and it is what is drawn.
     */
    let snowSurface: SnowPile = ground;
    /** Snow woken into moving grains where the blade disturbs it. */
    let grains: SnowGrain[] = [];
    /** The next ground column (moving left) to wake into grains as the blade comes. */
    let wakeColumn = -1;
    /**
     * Which way the cleaner walks on his next round: in from the right the
     * first time, and from alternate sides after that.
     */
    let nextHeading: CleanerHeading = -1;

    /** Snow left over from the last stretch woken, less than a grain. */
    let wakeSpareArea = 0;
    let cleaner: SnowCleaner | null = null;
    let cleanerFigure: CleanerFigure | null = null;
    /** Whether his 3D figure is loading, ready, or cannot be shown (no WebGL). */
    let cleanerFigureState: 'idle' | 'loading' | 'ready' | 'unavailable' =
        figureCanvas ? 'idle' : 'unavailable';
    let cleanerRestUntilMs = 0;
    /**
     * How long (ms) the foot of the page has been in view without a break,
     * so snow the visitor is looking at brings the cleaner out.
     */
    let groundWatchedMs = 0;
    let isStopped = false;
    let msSincePageHeightCheck = 0;
    /** The stirred air's vertical speed, in CSS px per second. */
    let airLiftY = 0;
    let frameId: number | undefined;
    let lastFrameTime: number | undefined;
    const trackedSurfaces = new Map<EffectSurface, TrackedSurface>();
    let nextSurfaceId = 1;

    const resize = () => {
        ({ width, height, pixelRatio } = canvasDrawingSize(
            {
                canvasWidth: canvas.clientWidth,
                canvasHeight: canvas.clientHeight,
                windowWidth: window.innerWidth,
                windowHeight: window.innerHeight,
                devicePixelRatio: window.devicePixelRatio,
            },
            MAXIMUM_PIXEL_RATIO
        ));
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        fitSnowToPage();
    };

    /**
     * Sizes the snow's column to the page (its width and full scroll height)
     * and keeps the flake count even across it. The first fall starts wholly
     * in the sky above the page, so the snow begins at the top and falls down
     * the page; flakes added when the page grows start in the sky too, so new
     * snow always arrives from the top.
     */
    function fitSnowToPage() {
        pageHeight = document.documentElement.scrollHeight;
        if (ground.depth.length !== Math.max(1, Math.round(width))) {
            ground = resizeGroundSnow(ground, width);
        }
        if (
            column.width === width &&
            column.groundY === snowColumnFor(width, pageHeight).groundY
        ) {
            return;
        }
        column = snowColumnFor(width, pageHeight);
        const targetCount = flakeCountForColumn(column);
        if (flakes.length === 0) {
            flakes = Array.from({ length: targetCount }, () => {
                const flake = createFlake(width, 0, random);
                return {
                    ...flake,
                    y: firstFallY(column, flake.radius, random),
                };
            });
            return;
        }
        if (flakes.length > targetCount) {
            flakes = flakes.slice(0, targetCount);
        }
        const addedCount = targetCount - flakes.length;
        const spreadHeight = (addedCount * column.columnHeight) / targetCount;
        while (flakes.length < targetCount) {
            flakes.push(
                createFlake(width, skyFlakeY(spreadHeight, random), random)
            );
        }
    }

    const syncSurfaces = () => {
        const surfaces = getEffectSurfaces();
        for (const surface of trackedSurfaces.keys()) {
            if (!surfaces.has(surface)) {
                trackedSurfaces.delete(surface);
            }
        }
        for (const surface of surfaces) {
            if (!trackedSurfaces.has(surface)) {
                trackedSurfaces.set(
                    surface,
                    createTrackedSurface(nextSurfaceId++, surface)
                );
            }
        }
    };

    /**
     * Meets a piece of snow moving from one screen point to the next with every
     * letter it reaches: it may come to rest on one, be stopped or pushed by
     * one (and end up at the returned screen point), or miss them all. Snow
     * shaken off a letter cannot settle back on it straight away
     * (`ignoredSurfaceId`), but still cannot pass through it.
     */
    const collide = (
        fromX: number,
        fromY: number,
        toX: number,
        toY: number,
        radius: number,
        landing: LandingMode,
        ignoredSurfaceId: number | null
    ): SnowContact => {
        let result: SnowContact = { kind: 'clear' };
        let startX = fromX;
        let startY = fromY;
        let endX = toX;
        let endY = toY;
        // Snow pushed out of one letter may be pushed into its neighbour, so
        // the spot it is moved to is checked against the others again.
        for (let pass = 0; pass < MAXIMUM_COLLISION_PASSES; pass++) {
            let wasDeflected = false;
            for (const tracked of trackedSurfaces.values()) {
                if (
                    !tracked.isVisible ||
                    !isInsideBounds(tracked.bounds, endX, endY)
                ) {
                    continue;
                }
                const contact = collideWithSurface(
                    tracked,
                    toLocalPoint(tracked.frame, startX, startY),
                    toLocalPoint(tracked.frame, endX, endY),
                    radius,
                    tracked.id === ignoredSurfaceId ? 'bounce' : landing
                );
                if (contact.kind === 'settled') {
                    return contact;
                }
                if (contact.kind === 'landed') {
                    return {
                        kind: 'landed',
                        surfaceId: tracked.id,
                        x: contact.x,
                    };
                }
                if (contact.kind === 'deflected') {
                    const point = toViewportPoint(
                        tracked.frame,
                        contact.x,
                        contact.y
                    );
                    result = { kind: 'deflected', x: point.x, y: point.y };
                    startX = point.x;
                    startY = point.y;
                    endX = point.x;
                    endY = point.y;
                    wasDeflected = true;
                }
            }
            if (!wasDeflected) {
                break;
            }
        }
        return result;
    };

    /** Sets clumps that came off a surface falling from where they lay. */
    const releaseClumps = (
        tracked: TrackedSurface,
        clumps: SnowClump[],
        now: number
    ) => {
        const { pile } = tracked;
        if (!pile) {
            return;
        }
        for (const clump of clumps) {
            if (looseClumps.length >= maximumLooseClumpCount) {
                return;
            }
            const radius = clumpRadius(clump.area);
            const start = toViewportPoint(
                tracked.frame,
                clump.column + 0.5 + clump.direction * (0.5 + radius),
                snowTopY(pile, clump.column) - radius
            );
            const isShaken = clump.direction === 0;
            const scatter = isShaken ? SHED_SCATTER : 0;
            const velocityX = tracked.velocityX + clump.direction * SPILL_SPEED;
            const piece = {
                ignoredSurfaceId: isShaken ? tracked.id : null,
                graceUntilMs: now + shedLandingGraceMs,
            };
            looseClumps.push({
                ...piece,
                x: start.x,
                y: start.y + pageScrollY,
                velocityX: velocityX + (random() - 0.5) * scatter,
                velocityY: tracked.velocityY + (random() - 0.5) * scatter * 0.5,
                radius,
                area: clump.area,
                opacity: 1,
                drag: clumpDrag,
                settles: true,
            });
            // Fine powder breaks away around the clump and drifts after it.
            for (let speck = 0; speck < powderPerClump; speck++) {
                looseClumps.push({
                    ...piece,
                    x: start.x + (random() - 0.5) * radius * 3,
                    // Above the clump, never down inside the letter it left.
                    y: start.y + pageScrollY - random() * radius * 2,
                    velocityX: velocityX + (random() - 0.5) * POWDER_SCATTER,
                    velocityY:
                        tracked.velocityY + (random() - 0.6) * POWDER_SCATTER,
                    radius: 0.4 + random() * 0.5,
                    area: 0,
                    opacity: 0.5 + random() * 0.4,
                    drag: powderDrag,
                    settles: false,
                });
            }
        }
    };

    /**
     * Knocks loose each flake resting on a ledge of the surface with chance
     * `fraction`, as a shake of that strength would, to fall like the rest.
     */
    const releaseLedgeGrains = (
        tracked: TrackedSurface,
        fraction: number,
        now: number
    ) => {
        const stillResting: LedgeGrain[] = [];
        for (const grain of tracked.ledgeGrains) {
            if (
                random() >= fraction ||
                looseClumps.length >= maximumLooseClumpCount
            ) {
                stillResting.push(grain);
                continue;
            }
            const start = toViewportPoint(tracked.frame, grain.x, grain.y);
            looseClumps.push({
                x: start.x,
                y: start.y + pageScrollY,
                velocityX: tracked.velocityX + (random() - 0.5) * SHED_SCATTER,
                velocityY: tracked.velocityY,
                radius: grain.radius,
                area: Math.PI * grain.radius ** 2,
                opacity: 1,
                drag: clumpDrag,
                settles: true,
                ignoredSurfaceId: tracked.id,
                graceUntilMs: now + shedLandingGraceMs,
            });
        }
        tracked.ledgeGrains = stillResting;
    };

    const updateSurfaces = (elapsedSeconds: number, now: number) => {
        syncSurfaces();
        const viewport: Bounds = {
            left: 0,
            top: 0,
            right: width,
            bottom: height,
        };
        for (const tracked of trackedSurfaces.values()) {
            updateTrackedSurface(tracked, elapsedSeconds, viewport);
            const { pile } = tracked;
            if (!pile) {
                continue;
            }
            releaseClumps(
                tracked,
                settleSnowPile(
                    pile,
                    snowReposeStepPx,
                    snowEdgeHoldPx,
                    Math.tan(tracked.frame.rotationRadians),
                    null,
                    snowRimCohesion
                ),
                now
            );
            for (let pass = 0; pass < SNOW_ROUNDING_PASSES; pass++) {
                roundSnowPile(pile, snowCapCurvaturePx, snowCapCliffPx);
            }
            const shedRate = shedRatePerSecond(
                tracked.shake,
                tracked.rotationDegrees
            );
            if (shedRate > 0 && elapsedSeconds > 0) {
                const fraction = 1 - Math.exp(-shedRate * elapsedSeconds);
                releaseClumps(tracked, shedSnowPile(pile, fraction), now);
                releaseLedgeGrains(tracked, fraction, now);
                releaseSettlingFlakes(tracked, fraction, now);
            }
        }
    };

    /**
     * Reads the scroll position for this frame. The snow lives in the page's
     * own air, so a scroll does not move it through the page; it only stirs
     * that air a little: the air picks up some of the page's speed and calms
     * again once the page stops.
     */
    const followScroll = (elapsedSeconds: number) => {
        pageScrollY = window.scrollY;
        const scrollDeltaY = pageScrollY - lastScrollY;
        lastScrollY = pageScrollY;
        if (elapsedSeconds > 0) {
            // A jump (a link to a section, a restored position) moves the page
            // without sweeping through the air, so it stirs nothing.
            const isJump = Math.abs(scrollDeltaY) > height / 2;
            const pageVelocityY = isJump ? 0 : -scrollDeltaY / elapsedSeconds;
            const targetLiftY = Math.max(
                -maximumAirLiftSpeed,
                Math.min(maximumAirLiftSpeed, pageVelocityY * scrollAirCarry)
            );
            const follow = 1 - Math.exp(-scrollAirCalming * elapsedSeconds);
            airLiftY += (targetLiftY - airLiftY) * follow;
        }
    };

    /** The snow pile a settling flake rests on: a letter's, or the ground's. */
    const pileUnder = (flake: SettlingFlake) => {
        if (flake.surfaceId === null) {
            return ground;
        }
        for (const tracked of trackedSurfaces.values()) {
            if (tracked.id === flake.surfaceId) {
                return tracked.pile;
            }
        }
        return null;
    };

    /**
     * Starts a landed flake (or a chunk come to rest) settling into the snow
     * under it. Past the limit it merges at once.
     */
    const addSettling = (flake: SettlingFlake) => {
        if (settlingFlakes.length < MAXIMUM_SETTLING_FLAKES) {
            settlingFlakes.push(flake);
            return;
        }
        const pile = pileUnder(flake);
        if (pile) {
            settleFlake(flake, pile, flake.mergeSeconds);
        }
    };

    /** Settles every landed flake a step further into its snow. */
    const updateSettlingFlakes = (elapsedSeconds: number) => {
        const stillSettling: SettlingFlake[] = [];
        for (const flake of settlingFlakes) {
            const pile = pileUnder(flake);
            if (!pile) {
                continue;
            }
            const next = settleFlake(flake, pile, elapsedSeconds);
            if (next) {
                stillSettling.push(next);
            }
        }
        settlingFlakes = stillSettling;
    };

    /**
     * Knocks loose each flake still settling on a shaken letter with chance
     * `fraction`, to fall with the rest of what the shake sheds.
     */
    const releaseSettlingFlakes = (
        tracked: TrackedSurface,
        fraction: number,
        now: number
    ) => {
        const { pile } = tracked;
        if (!pile) {
            return;
        }
        settlingFlakes = settlingFlakes.filter((flake) => {
            if (
                flake.surfaceId !== tracked.id ||
                random() >= fraction ||
                looseClumps.length >= maximumLooseClumpCount
            ) {
                return true;
            }
            const column = Math.floor(flake.x);
            const top = hasInk(pile, column) ? snowTopY(pile, column) : 0;
            const start = toViewportPoint(
                tracked.frame,
                flake.x,
                top - flake.radius
            );
            looseClumps.push({
                x: start.x,
                y: start.y + pageScrollY,
                velocityX: tracked.velocityX + (random() - 0.5) * SHED_SCATTER,
                velocityY: tracked.velocityY,
                radius: flake.radius,
                area: unsettledArea(flake),
                opacity: settlingOpacity(flake),
                drag: clumpDrag,
                settles: true,
                ignoredSurfaceId: tracked.id,
                graceUntilMs: now + shedLandingGraceMs,
            });
            return false;
        });
    };

    /**
     * Draws the flakes settling on a letter (`surfaceId`) or the ground (null),
     * each resting on top of the snow there (`topOf` gives its top, in the
     * drawing's current coordinates).
     */
    const drawSettlingOn = (
        surfaceId: number | null,
        topOf: (x: number) => number
    ) => {
        for (const flake of settlingFlakes) {
            if (flake.surfaceId !== surfaceId) {
                continue;
            }
            // In contact with the snow it is in focus: a crisp speck, not
            // the soft blur of a flake falling past the eye. As it settles it
            // shrinks and sinks until it is level with the surface.
            const radius = flake.radius * (1 - 0.4 * flake.settled);
            drawSoftDot(
                sprites.clump,
                flake.x,
                topOf(flake.x) - radius * 0.6 * (1 - flake.settled),
                radius,
                SETTLING_HALO,
                settlingOpacity(flake),
                true
            );
        }
    };

    /** Whether a page height is on screen, give or take `margin`. */
    const isOnScreen = (pageY: number, margin: number) => {
        const screenY = pageY - pageScrollY;
        return screenY > -margin && screenY < height + margin;
    };

    /** Whether a piece of snow at page point (x, y) has reached the snow on the ground. */
    const reachesGround = (x: number, y: number, radius: number) =>
        y + radius >= pageHeight - groundSnowDepthAt(snowSurface, x);

    /**
     * Brings the snow's surface up to date: the lying snow, raised wherever
     * grains lie or creep on top of it, so falling snow lands on them. A grain
     * flying through the air is not a surface to land on.
     */
    const refreshSnowSurface = () => {
        if (grains.length === 0) {
            snowSurface = ground;
            return;
        }
        const depth = Float32Array.from(ground.depth);
        for (const grain of grains) {
            const speed = Math.hypot(
                grain.x - grain.previousX,
                grain.y - grain.previousY
            );
            if (speed > SETTLED_GRAIN_SPEED || grain.escapeSeconds > 0) {
                continue;
            }
            const top = pageHeight - (grain.y - grain.radius);
            const first = Math.max(0, Math.floor(grain.x - grain.radius));
            const last = Math.min(
                depth.length - 1,
                Math.floor(grain.x + grain.radius)
            );
            for (let column = first; column <= last; column++) {
                depth[column] = Math.max(depth[column], top);
            }
        }
        snowSurface = { ...ground, depth };
    };

    /**
     * Moves every flake on. One that lands on a letter or reaches the ground
     * at the foot of the page becomes part of the snow there and is replaced
     * by a new flake at the top of the sky, so the fall keeps its strength.
     */
    const updateFlakes = (elapsedSeconds: number) => {
        flakes = flakes.map((flake) => {
            const next = advanceFlake(
                flake,
                elapsedSeconds,
                column,
                random,
                airLiftY
            );
            if (reachesGround(flakeX(next), next.y, next.radius)) {
                addSettling(
                    landedFlake(
                        null,
                        flakeX(next),
                        next.radius,
                        next.opacity,
                        random()
                    )
                );
                return createFlake(width, next.y - column.columnHeight, random);
            }
            if (elapsedSeconds === 0 || !isOnScreen(next.y, next.radius)) {
                return next;
            }
            const contact = collide(
                flakeX(flake),
                flake.y - pageScrollY,
                flakeX(next),
                next.y - pageScrollY,
                next.radius,
                'settle',
                null
            );
            if (contact.kind === 'landed') {
                addSettling(
                    landedFlake(
                        contact.surfaceId,
                        contact.x,
                        next.radius,
                        next.opacity,
                        random()
                    )
                );
                return createFlake(width, next.y - column.columnHeight, random);
            }
            if (contact.kind === 'settled') {
                return createFlake(width, next.y - column.columnHeight, random);
            }
            if (contact.kind === 'deflected') {
                // Stopped against a letter: it stays at the wall and keeps
                // falling beside it, its sway now centred there.
                return {
                    ...next,
                    driftX:
                        contact.x -
                        Math.sin(next.swayPhase) * next.swayAmplitude,
                    y: contact.y + pageScrollY,
                };
            }
            return next;
        });
    };

    const updateLooseClumps = (elapsedSeconds: number, now: number) => {
        const stillFalling: LooseClump[] = [];
        for (const clump of looseClumps) {
            if (clump.isRolling) {
                const roll = rollChunk(
                    clump,
                    snowSurface,
                    pageHeight,
                    elapsedSeconds,
                    bladeWall()
                );
                if (roll.kind === 'rolling') {
                    stillFalling.push(roll.clump);
                } else if (roll.kind === 'rested') {
                    addSettling(
                        restedChunk(null, clump.x, clump.area, clump.radius)
                    );
                }
                continue;
            }
            const next = advanceLooseClump(clump, elapsedSeconds);
            if (reachesGround(next.x, next.y, next.radius)) {
                // A clump comes down onto the ground snow and rolls along it
                // until it comes to rest; powder melts into it.
                if (next.settles) {
                    stillFalling.push({
                        ...next,
                        y:
                            pageHeight -
                            groundSnowDepthAt(snowSurface, next.x) -
                            next.radius,
                        velocityY: 0,
                        isRolling: true,
                    });
                }
                continue;
            }
            if (!isOnScreen(next.y, next.radius * 4)) {
                stillFalling.push(next);
                continue;
            }
            const ignoredSurfaceId =
                now < clump.graceUntilMs ? clump.ignoredSurfaceId : null;
            const contact = collide(
                clump.x,
                clump.y - pageScrollY,
                next.x,
                next.y - pageScrollY,
                next.radius,
                next.settles ? 'settle' : 'melt',
                ignoredSurfaceId
            );
            if (contact.kind === 'landed') {
                addSettling(
                    restedChunk(
                        contact.surfaceId,
                        contact.x,
                        next.area,
                        next.radius
                    )
                );
                continue;
            }
            if (contact.kind === 'settled') {
                continue;
            }
            if (contact.kind === 'deflected') {
                // Soft snow striking steel: it loses nearly all its sideways
                // speed, bouncing back only a little, and its fall is checked
                // if it was stopped from below.
                const screenY = next.y - pageScrollY;
                stillFalling.push({
                    ...next,
                    x: contact.x,
                    y: contact.y + pageScrollY,
                    velocityX: -next.velocityX * wallBounce,
                    velocityY: contact.y < screenY ? 0 : next.velocityY,
                });
                continue;
            }
            stillFalling.push(next);
        }
        looseClumps = stillFalling;
    };

    /**
     * Draws the snow lying on each visible surface in the surface's own pose:
     * bright on top, shading to a cool tone where it meets the letter, with a
     * soft shadow cast on the letter beneath.
     */
    const drawPiles = () => {
        context.shadowColor = colors.pileShadow;
        context.shadowBlur = PILE_SHADOW_BLUR * pixelRatio;
        context.shadowOffsetY = PILE_SHADOW_DROP * pixelRatio;
        for (const tracked of trackedSurfaces.values()) {
            const { pile, frame } = tracked;
            if (!pile || !tracked.isVisible) {
                continue;
            }
            context.save();
            context.translate(
                frame.left + frame.originX + frame.offsetX,
                frame.top + frame.originY + frame.offsetY
            );
            context.rotate(frame.rotationRadians);
            context.translate(-frame.originX, -frame.originY);
            for (const run of snowRuns(pile)) {
                const gradient = context.createLinearGradient(
                    0,
                    runTopY(pile, run),
                    0,
                    runBaseY(pile, run)
                );
                gradient.addColorStop(0, colors.pileFill);
                gradient.addColorStop(0.5, colors.pileFill);
                gradient.addColorStop(1, colors.pileShade);
                context.fillStyle = gradient;
                context.beginPath();
                traceSnowRun(context, pile, run);
                context.fill();
            }
            for (const grain of tracked.ledgeGrains) {
                drawSoftDot(
                    sprites.clump,
                    grain.x,
                    grain.y,
                    grain.radius,
                    CLUMP_HALO,
                    1
                );
            }
            drawSettlingOn(tracked.id, (x) => {
                const column = Math.floor(x);
                return hasInk(pile, column) ? snowTopY(pile, column) : 0;
            });
            context.restore();
        }
        context.shadowColor = 'transparent';
        context.shadowBlur = 0;
        context.shadowOffsetY = 0;
    };

    /**
     * Stamps a soft sprite, `halo` times the radius across, at each point.
     * `withShadow` lays the white-flake shadow just beneath it first, where
     * the theme has one (a pale page), so white snow stays visible on it.
     */
    const drawSoftDot = (
        sprite: HTMLCanvasElement | null,
        x: number,
        y: number,
        radius: number,
        halo: number,
        opacity: number,
        withShadow = false
    ) => {
        if (!sprite) {
            return;
        }
        const size = radius * 2 * halo;
        if (withShadow && sprites.flakeShadow) {
            const shadowSize = size * FLAKE_SHADOW_SPREAD;
            context.globalAlpha = opacity;
            context.drawImage(
                sprites.flakeShadow,
                x - shadowSize / 2,
                y + radius * FLAKE_SHADOW_DROP - shadowSize / 2,
                shadowSize,
                shadowSize
            );
        }
        context.globalAlpha = opacity;
        context.drawImage(sprite, x - size / 2, y - size / 2, size, size);
    };

    /**
     * Draws the snow on the ground along the foot of the page, when it is on
     * screen: soft drifts, bright on top and shading to a cool tone below.
     */
    const drawGround = () => {
        const groundScreenY = pageHeight - pageScrollY;
        if (
            groundScreenY < 0 ||
            groundScreenY - maximumGroundDepthPx > height
        ) {
            return;
        }
        context.save();
        context.translate(0, groundScreenY);
        for (const run of snowRuns(ground, GROUND_SNOW_OUTLINE)) {
            const gradient = context.createLinearGradient(
                0,
                runTopY(ground, run, GROUND_SNOW_OUTLINE),
                0,
                runBaseY(ground, run)
            );
            gradient.addColorStop(0, colors.pileFill);
            gradient.addColorStop(0.6, colors.pileFill);
            gradient.addColorStop(1, colors.pileShade);
            context.fillStyle = gradient;
            context.beginPath();
            traceSnowRun(context, ground, run, GROUND_SNOW_OUTLINE);
            context.fill();
        }
        if (colors.groundRim !== 'transparent') {
            // Outline the top of the drifts, so they read against a pale page.
            context.strokeStyle = colors.groundRim;
            context.lineWidth = 1;
            context.lineJoin = 'round';
            context.beginPath();
            for (const run of snowRuns(ground, GROUND_SNOW_OUTLINE)) {
                traceSnowRunTop(context, ground, run, GROUND_SNOW_OUTLINE);
            }
            context.stroke();
        }
        drawGrains();
        drawSettlingOn(null, (x) => -groundSnowDepthAt(snowSurface, x));
        context.restore();
    };

    /**
     * Draws the moving grains (in the ground's coordinates: y 0 is the bare
     * ground), each a lit speck over a shaded one a touch lower, so a pile of
     * them reads as packed snow with depth. Grains escaping round the blade
     * shrink and fade as they go.
     */
    const drawGrains = () => {
        for (const pass of ['shade', 'light'] as const) {
            const sprite =
                pass === 'shade' ? sprites.grainShade : sprites.clump;
            for (const grain of grains) {
                const escaping =
                    grain.escapeSeconds > 0
                        ? grain.escapeSeconds / GRAIN_ESCAPE_SECONDS
                        : 1;
                const radius = grain.radius * (0.4 + 0.6 * escaping);
                drawSoftDot(
                    sprite,
                    grain.x,
                    grain.y - pageHeight + (pass === 'shade' ? 0.6 : -0.3),
                    radius * (pass === 'shade' ? 1.15 : 1),
                    GRAIN_HALO,
                    escaping
                );
            }
        }
    };

    const draw = () => {
        context.clearRect(0, 0, width, height);
        drawGround();
        drawCleanerShadow();
        drawPiles();
        for (const clump of looseClumps) {
            if (!isOnScreen(clump.y, 8)) {
                continue;
            }
            drawSoftDot(
                sprites.clump,
                clump.x,
                clump.y - pageScrollY,
                clump.radius,
                CLUMP_HALO,
                clump.opacity,
                true
            );
        }
        for (const flake of flakes) {
            if (!isOnScreen(flake.y, flake.radius * 4)) {
                continue;
            }
            drawSoftDot(
                sprites.flake,
                flakeX(flake),
                flake.y - pageScrollY,
                flake.radius,
                FLAKE_HALO + flake.nearness * NEAR_FLAKE_EXTRA_HALO,
                flake.opacity,
                true
            );
        }
        context.globalAlpha = 1;
    };

    /** Where the ground at the foot of the page is on screen (its y). */
    const groundScreenY = () => pageHeight - pageScrollY;

    const isGroundOnScreen = () => {
        const y = groundScreenY();
        return y >= 0 && y <= height + 1;
    };

    /**
     * Calls the snow cleaner out once the ground snow has piled up, or lies
     * plain to see and has been watched a while (see isGroundSnowDue), and
     * the foot of the page is on screen to see him. His 3D figure (three.js and
     * its model files) is fetched only then, the first time; where it cannot
     * be shown he never comes, and the snow simply stays.
     */
    const callCleanerIfDue = (now: number, elapsedSeconds: number) => {
        groundWatchedMs = isGroundOnScreen()
            ? groundWatchedMs + elapsedSeconds * 1000
            : 0;
        const isDue =
            cleaner === null &&
            figureCanvas !== null &&
            now >= cleanerRestUntilMs &&
            isGroundOnScreen() &&
            isGroundSnowDue(
                pileArea(ground) / ground.depth.length,
                groundWatchedMs
            );
        if (!isDue) {
            return;
        }
        if (cleanerFigureState === 'ready') {
            cleaner = createSnowCleaner(width, height, nextHeading);
            wakeColumn = nextHeading === -1 ? ground.depth.length - 1 : 0;
            wakeSpareArea = 0;
            return;
        }
        if (cleanerFigureState !== 'idle') {
            return;
        }
        cleanerFigureState = 'loading';
        import('@/components/animations/Snowfall/cleanerFigure')
            .then(({ createCleanerFigure }) =>
                createCleanerFigure(figureCanvas)
            )
            .then(
                (figure) => {
                    if (isStopped) {
                        figure.dispose();
                        return;
                    }
                    cleanerFigure = figure;
                    cleanerFigureState = 'ready';
                },
                () => {
                    cleanerFigureState = 'unavailable';
                }
            );
    };

    /**
     * The snow in the stretch of `span` columns from `left`: taken out of the
     * ground and woken into grains as the blade comes to it.
     */
    const wakeSnowIntoGrains = (left: number, span: number) => {
        let area = 0;
        for (let column = left; column < left + span; column++) {
            area += ground.depth[column];
            ground.depth[column] = 0;
            ground.bank[column] = 0;
        }
        const woken = grainsFromSnow(
            left,
            span,
            area / span,
            pageHeight,
            GRAIN_RADIUS,
            wakeSpareArea,
            random
        );
        wakeSpareArea = woken.spareArea;
        for (const grain of woken.grains) {
            grains.push(grain);
        }
    };

    /**
     * How far ahead of the blade (at `bladeX`, heading `heading`) a page x
     * is, in CSS px: negative behind it.
     */
    const aheadOfBlade = (x: number, bladeX: number, heading: CleanerHeading) =>
        heading * (x - bladeX);

    /** Whether a grain is part of the pile he is pushing: ahead of the blade and on the move. */
    const isPushed = (
        grain: SnowGrain,
        bladeX: number,
        heading: CleanerHeading,
        reach: number
    ) => {
        const ahead = aheadOfBlade(grain.x, bladeX, heading);
        return (
            grain.escapeSeconds === 0 &&
            grain.stillFrames < PUSHED_GRAIN_STILL_FRAMES &&
            ahead > 0 &&
            ahead < reach
        );
    };

    /**
     * The snow (CSS px squared) he is pushing: the grains moving ahead of the
     * blade, up to `reach` ahead. Snow woken ahead but not yet reached lies
     * still, and weighs nothing yet.
     */
    const loadAhead = (
        bladeX: number,
        heading: CleanerHeading,
        reach: number
    ) => {
        let load = 0;
        for (const grain of grains) {
            if (isPushed(grain, bladeX, heading, reach)) {
                load += snowGrainArea(grain.radius);
            }
        }
        return load;
    };

    /**
     * Walks the snow cleaner on and lets his blade push into the snow: as it
     * comes, the snow ahead of it wakes into grains, which the blade shoves
     * and which pile, slip and tumble by themselves (see updateGrains). The
     * heavier the pile against the blade, the harder he works. More than the
     * blade can hold escapes round its ends. Once he has walked off the left
     * edge he goes in to rest.
     */
    const updateCleaner = (elapsedSeconds: number, now: number) => {
        callCleanerIfDue(now, elapsedSeconds);
        if (!cleaner) {
            return;
        }
        const bladeHeight = cleanerBladeHeightPx(cleaner);
        const heapReach = cleaner.heightPx * shovelledSnowReachRatio;
        cleaner = advanceSnowCleaner(
            cleaner,
            elapsedSeconds,
            loadAhead(
                cleanerBladeX(cleaner),
                cleaner.heading,
                heapReach * 1.5
            ) /
                (bladeHeight * heapReach * cleanerFullLoadShare)
        );
        const bladeX = cleanerBladeX(cleaner);
        const { heading } = cleaner;

        // Wake the snow the blade is about to reach into grains, and sweep
        // up any flakes still settling there. Flakes settling behind the
        // blade, on ground he has already cleared, stay.
        const wakeAhead = cleaner.heightPx * WAKE_AHEAD_RATIO;
        const columns = ground.depth.length;
        while (
            wakeColumn >= 0 &&
            wakeColumn < columns &&
            aheadOfBlade(wakeColumn, bladeX, heading) <= wakeAhead
        ) {
            if (heading === -1) {
                const left = Math.max(0, wakeColumn - GRAIN_COLUMN_WIDTH + 1);
                wakeSnowIntoGrains(left, wakeColumn - left + 1);
            } else {
                const right = Math.min(
                    columns - 1,
                    wakeColumn + GRAIN_COLUMN_WIDTH - 1
                );
                wakeSnowIntoGrains(wakeColumn, right - wakeColumn + 1);
            }
            wakeColumn += heading * GRAIN_COLUMN_WIDTH;
        }
        settlingFlakes = settlingFlakes.filter(
            (flake) =>
                flake.surfaceId !== null ||
                !isWokenAheadOfBlade(flake.x, bladeX, wakeColumn, heading)
        );

        // Snow heaped higher than the blade, close against it, escapes round
        // its ends and out of the path, a little at a time, as a loaded
        // pusher sheds it.
        const bladeTop = pageHeight - bladeHeight;
        const escapeReach = bladeHeight * GRAIN_ESCAPE_REACH;
        const escapeChance = 1 - Math.exp(-GRAIN_ESCAPE_RATE * elapsedSeconds);
        for (const grain of grains) {
            const ahead = aheadOfBlade(grain.x, bladeX, heading);
            const isOverTheBlade =
                grain.escapeSeconds === 0 &&
                ahead > 0 &&
                ahead < escapeReach &&
                grain.y + grain.radius < bladeTop;
            if (isOverTheBlade && random() < escapeChance) {
                grain.escapeSeconds = GRAIN_ESCAPE_SECONDS;
            }
        }

        if (isCleanerGone(cleaner)) {
            // Next time he comes in from the side he has just left by.
            nextHeading = cleaner.heading === -1 ? 1 : -1;
            cleaner = null;
            cleanerFigure?.hide();
            cleanerRestUntilMs = now + cleanerRestMs;
        }
    };

    /**
     * Moves the woken grains on (see stepGrains), with the blade shoving them
     * while he is out. A grain that has come to rest on the snow, clear of
     * the blade, goes back to being lying snow, with exactly its own amount:
     * only snow that is moving is simulated.
     */
    const updateGrains = (elapsedSeconds: number) => {
        if (grains.length === 0 || elapsedSeconds === 0) {
            return;
        }
        const bladeX = cleaner ? cleanerBladeX(cleaner) : null;
        grains = stepGrains(
            grains,
            {
                floorAt: (x) => pageHeight - groundSnowDepthAt(ground, x),
                blade:
                    cleaner && bladeX !== null
                        ? {
                              x: bladeX,
                              top: pageHeight - cleanerBladeHeightPx(cleaner),
                              bottom: pageHeight,
                              heading: cleaner.heading,
                          }
                        : null,
                pageWidth: width,
            },
            elapsedSeconds
        );
        const clearance = cleaner ? cleaner.heightPx * GRAIN_REST_CLEARANCE : 0;
        grains = grains.filter((grain) => {
            const ahead =
                cleaner && bladeX !== null
                    ? aheadOfBlade(grain.x, bladeX, cleaner.heading)
                    : 0;
            const isClearOfBlade =
                bladeX === null ||
                ahead > clearance ||
                ahead < -GRAIN_RADIUS * 2;
            const isOnTheSnow =
                grain.y + grain.radius >=
                pageHeight - groundSnowDepthAt(ground, grain.x) - 0.5;
            const isAtRest =
                grain.stillFrames >= GRAIN_REST_FRAMES &&
                grain.escapeSeconds === 0 &&
                isOnTheSnow &&
                isClearOfBlade;
            if (!isAtRest) {
                return true;
            }
            addSnowToGround(
                ground,
                grain.x,
                snowGrainArea(grain.radius),
                GRAIN_COLUMN_WIDTH
            );
            return false;
        });
    };

    /**
     * His pusher's blade as a wall in the ground snow while he is out: its
     * face (page x) and its height. Chunks rolling down the heap ahead of it
     * cannot roll back through it.
     */
    const bladeWall = (): GroundWall | null =>
        cleaner
            ? {
                  x: cleanerBladeX(cleaner),
                  height: cleanerBladeHeightPx(cleaner),
                  heading: cleaner.heading,
              }
            : null;

    /** A soft shadow on the ground under his feet, to stand him on it. */
    const drawCleanerShadow = () => {
        if (!cleaner || !isGroundOnScreen()) {
            return;
        }
        const x = cleanerX(cleaner);
        const y = groundScreenY() - 1;
        const radiusX = cleaner.heightPx * 0.26;
        const radiusY = cleaner.heightPx * 0.025;
        context.save();
        context.translate(x, y);
        context.scale(1, radiusY / radiusX);
        const shadow = context.createRadialGradient(0, 0, 0, 0, 0, radiusX);
        shadow.addColorStop(0, colors.pileShadow);
        shadow.addColorStop(1, 'transparent');
        context.fillStyle = shadow;
        context.beginPath();
        context.arc(0, 0, radiusX, 0, Math.PI * 2);
        context.fill();
        context.restore();
    };

    /** Draws the 3D cleaner where he is, while the foot of the page is in view. */
    const drawCleaner = () => {
        if (!cleaner || !cleanerFigure) {
            return;
        }
        if (!isGroundOnScreen()) {
            cleanerFigure.hide();
            return;
        }
        cleanerFigure.render(
            cleanerX(cleaner),
            groundScreenY(),
            cleaner.heightPx,
            cleaner.walkedMetres,
            cleaner.effort,
            cleaner.heading
        );
    };

    const frame = (time: number) => {
        const elapsedMs =
            lastFrameTime === undefined
                ? 0
                : Math.min(time - lastFrameTime, maximumFrameStepMs);
        lastFrameTime = time;
        const elapsedSeconds = elapsedMs / 1000;
        msSincePageHeightCheck += elapsedMs;
        if (msSincePageHeightCheck >= pageHeightCheckMs) {
            msSincePageHeightCheck = 0;
            fitSnowToPage();
        }
        followScroll(elapsedSeconds);
        // While he is pushing, lying snow cannot slide into the stretch ahead
        // of him that has woken into grains.
        settleGroundSnow(
            ground,
            cleaner
                ? cleaner.heading === -1
                    ? wakeColumn + 1
                    : wakeColumn
                : null
        );
        updateCleaner(elapsedSeconds, time);
        refreshSnowSurface();
        updateSurfaces(elapsedSeconds, time);
        updateFlakes(elapsedSeconds);
        updateGrains(elapsedSeconds);
        updateLooseClumps(elapsedSeconds, time);
        updateSettlingFlakes(elapsedSeconds);
        draw();
        drawCleaner();
        frameId = window.requestAnimationFrame(frame);
    };

    const play = () => {
        if (frameId === undefined) {
            lastFrameTime = undefined;
            lastScrollY = window.scrollY;
            pageScrollY = window.scrollY;
            frameId = window.requestAnimationFrame(frame);
        }
    };

    const pause = () => {
        if (frameId !== undefined) {
            window.cancelAnimationFrame(frameId);
            frameId = undefined;
        }
    };

    const onVisibilityChange = () => {
        if (document.hidden) {
            pause();
        } else {
            play();
        }
    };

    resize();
    window.addEventListener('resize', resize);
    // A scrollbar coming or going (the page growing past the window) changes
    // the canvas's width without resizing the window.
    const canvasSizeObserver =
        typeof ResizeObserver === 'undefined'
            ? null
            : new ResizeObserver(resize);
    canvasSizeObserver?.observe(canvas);
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (!document.hidden) {
        play();
    }

    return {
        refreshColors: () => {
            colors = readSnowColors(canvas);
            sprites = createSnowSprites(colors);
        },
        stop: () => {
            isStopped = true;
            cleanerFigure?.dispose();
            pause();
            window.removeEventListener('resize', resize);
            canvasSizeObserver?.disconnect();
            document.removeEventListener(
                'visibilitychange',
                onVisibilityChange
            );
            context.clearRect(0, 0, width, height);
        },
    };
}
