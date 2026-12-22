import {
    SIGNATURE_PATH_D,
    SIGNATURE_VIEW_BOX,
} from '@/components/icons/shibbir';
import { createCoverageMask } from '@/components/layout/Footer/SignatureDither/coverageMask';
import {
    columnActivity,
    decorativeDayLevels,
} from '@/components/layout/Footer/SignatureDither/ditherActivity';
import { bayerThresholds } from '@/components/layout/Footer/SignatureDither/ditherField';
import {
    ditherGridLayout,
    type DitherGridLayout,
} from '@/components/layout/Footer/SignatureDither/ditherGrid';
import { pointerProximity } from '@/components/layout/Footer/SignatureDither/pointerProximity';
import { readDitherColors } from '@/components/layout/Footer/SignatureDither/readDitherColors';
import {
    renderDitherPixels,
    type DitherRipple,
} from '@/components/layout/Footer/SignatureDither/renderDitherPixels';
import { githubActivityDays } from '@/components/layout/Footer/SignatureDither/contents';
import { watchGithubActivity } from '@/components/layout/Footer/SignatureDither/githubActivityStore';
import { easeToward } from '@/utils/easeToward';

// The Bayer matrix side: 8 gives 64 distinct light levels per tone.
const THRESHOLD_SIZE = 8;
// The lamp's reach, as a share of the signature's width, within bounds in CSS
// pixels.
const LAMP_RADIUS_SHARE = 0.2;
const LAMP_RADIUS_MIN = 70;
const LAMP_RADIUS_MAX = 280;
// The lamp glides after the pointer and swells and fades more slowly, so the
// light trails the cursor calmly instead of snapping to it.
const LAMP_POSITION_EASE_MS = 90;
const LAMP_STRENGTH_EASE_MS = 320;
const LAMP_POSITION_SETTLE_PX = 0.5;
const LAMP_STRENGTH_SETTLE = 0.002;
// A click or tap sends a ring of light out through the pixels.
const RIPPLE_SPEED_PX_PER_MS = 0.32;
const RIPPLE_WIDTH_PX = 16;
const RIPPLE_LIFETIME_MS = 1400;
const RIPPLE_PEAK = 0.7;
const MAX_RIPPLES = 4;
// How gently the letters settle onto new activity (the real calendar replacing
// the decorative fallback), and when a column counts as settled.
const ACTIVITY_FADE_MS = 650;
const ACTIVITY_SETTLE = 0.002;
// Cap on one frame's elapsed time, so a backgrounded tab does not jump.
const MAX_FRAME_MS = 100;

type Ripple = { x: number; y: number; ageMs: number };

type Grid = DitherGridLayout & {
    coverage: Float32Array;
    image: ImageData;
    // Activity per column: where it is heading (from dayLevels) and what is
    // drawn while it fades there.
    targetActivity: Float32Array;
    shownActivity: Float32Array;
};

/**
 * Draws the footer signature as a three-tone ordered dither on `canvas` and
 * keeps it interactive. The letters show the maintainer's last
 * githubActivityDays days of GitHub activity, oldest in the "S" and today in
 * the "D": a busier day dithers denser and brighter. Until the real calendar
 * arrives (from the 4-hour cache or the proxy, via watchGithubActivity) a
 * seeded decorative calendar shows, then fades onto the real one. A fine
 * pointer nearing `surface` (the signature's box)
 * lights a lamp that brightens the dither dots of the letters around it, never
 * the space between them, while a slow diagonal sweep drifts across the name; a click or tap
 * anywhere on `surface` sends out a ripple of light. The frame loop runs
 * only while something is moving and stops once everything settles, so a
 * still footer costs nothing. Reduced motion keeps the lamp (moved straight to
 * the pointer) but drops the sweep's drift and the ripples. Redraws on resize
 * and theme change. Returns a cleanup, or null without a 2D context.
 */
export function startDitherSignature(
    canvas: HTMLCanvasElement,
    surface: HTMLElement
): (() => void) | null {
    const context = canvas.getContext('2d');
    const pixels = document.createElement('canvas');
    const pixelsContext = pixels.getContext('2d');
    if (!context || !pixelsContext) {
        return null;
    }

    const [, , viewBoxWidth] = SIGNATURE_VIEW_BOX.split(' ').map(Number);
    const thresholds = bayerThresholds(THRESHOLD_SIZE);
    const reduceMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;
    const finePointer = window.matchMedia(
        '(hover: hover) and (pointer: fine)'
    ).matches;
    const lampPositionEaseMs = reduceMotion ? 0 : LAMP_POSITION_EASE_MS;
    const activityFadeMs = reduceMotion ? 0 : ACTIVITY_FADE_MS;
    let dayLevels = decorativeDayLevels(githubActivityDays);

    let colors = readDitherColors(canvas);
    let grid: Grid | null = null;
    let lampRadiusPx = LAMP_RADIUS_MIN;
    // The pointer in client coordinates, and the lamp as drawn (CSS pixels
    // relative to the canvas), easing toward it.
    let pointerX = 0;
    let pointerY = 0;
    let pointerSeen = false;
    let lampX = 0;
    let lampY = 0;
    let lampStrength = 0;
    const ripples: Ripple[] = [];
    // The sweep's clock only advances while the lamp is lit, so a still
    // footer keeps a still pattern.
    let sweepTimeMs = 0;

    const render = () => {
        if (!grid) {
            return;
        }
        const { cellCss } = grid;
        renderDitherPixels(grid.image.data, {
            columns: grid.columns,
            rows: grid.rows,
            coverage: grid.coverage,
            thresholds,
            thresholdSize: THRESHOLD_SIZE,
            ink: colors.ink,
            highlight: colors.highlight,
            activity: grid.shownActivity,
            lamp: {
                x: lampX / cellCss,
                y: lampY / cellCss,
                radius: lampRadiusPx / cellCss,
                strength: lampStrength,
            },
            ripples: ripples.map(
                (ripple): DitherRipple => ({
                    x: ripple.x / cellCss,
                    y: ripple.y / cellCss,
                    radius: (ripple.ageMs * RIPPLE_SPEED_PX_PER_MS) / cellCss,
                    width: RIPPLE_WIDTH_PX / cellCss,
                    strength:
                        RIPPLE_PEAK *
                        (1 - ripple.ageMs / RIPPLE_LIFETIME_MS) ** 2,
                })
            ),
            timeMs: sweepTimeMs,
        });
        pixelsContext.putImageData(grid.image, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.imageSmoothingEnabled = false;
        context.drawImage(
            pixels,
            0,
            0,
            grid.columns * grid.pitch,
            grid.rows * grid.pitch
        );
    };

    let frame = 0;
    let lastFrameTime = 0;
    const animate = (time: number) => {
        const elapsedMs = lastFrameTime
            ? Math.min(time - lastFrameTime, MAX_FRAME_MS)
            : 16;
        lastFrameTime = time;

        let lampSettled = true;
        if (finePointer && pointerSeen) {
            const rect = canvas.getBoundingClientRect();
            const targetStrength = pointerProximity(rect, pointerX, pointerY);
            const targetX = pointerX - rect.left;
            const targetY = pointerY - rect.top;
            // While the lamp is dark, jump it to the pointer so it never
            // visibly slides in from wherever it was last.
            const positionEaseMs =
                lampStrength < LAMP_STRENGTH_SETTLE ? 0 : lampPositionEaseMs;
            lampX = easeToward(lampX, targetX, elapsedMs, positionEaseMs);
            lampY = easeToward(lampY, targetY, elapsedMs, positionEaseMs);
            lampStrength = easeToward(
                lampStrength,
                targetStrength,
                elapsedMs,
                LAMP_STRENGTH_EASE_MS
            );
            lampSettled =
                Math.abs(lampX - targetX) < LAMP_POSITION_SETTLE_PX &&
                Math.abs(lampY - targetY) < LAMP_POSITION_SETTLE_PX &&
                Math.abs(lampStrength - targetStrength) < LAMP_STRENGTH_SETTLE;
            if (lampSettled) {
                lampX = targetX;
                lampY = targetY;
                lampStrength = targetStrength;
            }
        }

        for (let index = ripples.length - 1; index >= 0; index--) {
            ripples[index].ageMs += elapsedMs;
            if (ripples[index].ageMs >= RIPPLE_LIFETIME_MS) {
                ripples.splice(index, 1);
            }
        }

        let activityFading = false;
        if (grid) {
            const { shownActivity, targetActivity } = grid;
            for (let column = 0; column < shownActivity.length; column++) {
                const target = targetActivity[column];
                if (shownActivity[column] === target) {
                    continue;
                }
                const next = easeToward(
                    shownActivity[column],
                    target,
                    elapsedMs,
                    activityFadeMs
                );
                const settled = Math.abs(next - target) < ACTIVITY_SETTLE;
                shownActivity[column] = settled ? target : next;
                activityFading ||= !settled;
            }
        }

        const sweeping = !reduceMotion && lampStrength > LAMP_STRENGTH_SETTLE;
        if (sweeping) {
            sweepTimeMs += elapsedMs;
        }

        render();

        if (!lampSettled || sweeping || activityFading || ripples.length > 0) {
            frame = requestAnimationFrame(animate);
            return;
        }
        frame = 0;
        lastFrameTime = 0;
    };
    const wake = () => {
        if (frame) {
            return;
        }
        frame = requestAnimationFrame(animate);
    };

    const onPointerMove = (event: PointerEvent) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        pointerSeen = true;
        wake();
    };
    const onPointerDown = (event: PointerEvent) => {
        if (reduceMotion) {
            return;
        }
        const rect = canvas.getBoundingClientRect();
        ripples.push({
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
            ageMs: 0,
        });
        if (ripples.length > MAX_RIPPLES) {
            ripples.shift();
        }
        wake();
    };
    if (finePointer) {
        window.addEventListener('pointermove', onPointerMove, {
            passive: true,
        });
    }
    surface.addEventListener('pointerdown', onPointerDown, { passive: true });

    // Match the backing store to the rendered size times the pixel ratio, and
    // lay a fresh grid over it, so the pixels stay crisp at any width.
    const resizeObserver = new ResizeObserver(() => {
        const pixelRatio = window.devicePixelRatio || 1;
        canvas.width = Math.round(canvas.clientWidth * pixelRatio);
        canvas.height = Math.round(canvas.clientHeight * pixelRatio);
        const layout = ditherGridLayout(
            canvas.width,
            canvas.height,
            canvas.clientWidth,
            pixelRatio
        );
        const coverage = createCoverageMask(
            layout.columns,
            layout.rows,
            SIGNATURE_PATH_D,
            canvas.width / viewBoxWidth / layout.pitch
        );
        if (!coverage) {
            grid = null;
            context.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }
        pixels.width = layout.columns;
        pixels.height = layout.rows;
        const targetActivity = columnActivity(layout.columns, dayLevels);
        grid = {
            ...layout,
            coverage,
            image: pixelsContext.createImageData(layout.columns, layout.rows),
            targetActivity,
            shownActivity: Float32Array.from(targetActivity),
        };
        lampRadiusPx = Math.min(
            LAMP_RADIUS_MAX,
            Math.max(LAMP_RADIUS_MIN, canvas.clientWidth * LAMP_RADIUS_SHARE)
        );
        render();
    });
    resizeObserver.observe(canvas);

    // The real calendar: applied at once if it arrives before the first draw
    // (a warm cache), otherwise faded onto what is showing.
    const stopWatchingActivity = watchGithubActivity(surface, (levels) => {
        dayLevels = levels;
        if (!grid) {
            return;
        }
        grid.targetActivity = columnActivity(grid.columns, dayLevels);
        wake();
    });

    // The tones come from theme-aware custom properties, so re-read them when
    // the theme switcher flips data-theme or the OS scheme changes.
    const redrawForTheme = () => {
        colors = readDitherColors(canvas);
        render();
    };
    const themeObserver = new MutationObserver(redrawForTheme);
    themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
    });
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    colorSchemeQuery.addEventListener('change', redrawForTheme);

    return () => {
        if (frame) {
            cancelAnimationFrame(frame);
        }
        window.removeEventListener('pointermove', onPointerMove);
        surface.removeEventListener('pointerdown', onPointerDown);
        stopWatchingActivity();
        themeObserver.disconnect();
        colorSchemeQuery.removeEventListener('change', redrawForTheme);
        resizeObserver.disconnect();
    };
}
