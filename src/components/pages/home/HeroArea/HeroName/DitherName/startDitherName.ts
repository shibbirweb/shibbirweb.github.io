import {
    bayerThresholds,
    rippleLight,
} from '@/components/layout/Footer/SignatureDither/ditherField';
import type { DitherColor } from '@/components/layout/Footer/SignatureDither/renderDitherPixels';
import { readDitherColors } from '@/components/layout/Footer/SignatureDither/readDitherColors';
import styles from '@/components/pages/home/HeroArea/HeroName/DitherName/DitherName.module.css';
import {
    DISSOLVE_PEAK,
    distanceToPath,
    easeDissolve,
    type Point,
    pointerDissolve,
    type Ripple,
} from '@/components/pages/home/HeroArea/HeroName/DitherName/dissolveField';
import {
    type LetterCell,
    letterCells,
} from '@/components/pages/home/HeroArea/HeroName/DitherName/letterCells';
import {
    type LetterPose,
    toRestingPoint,
} from '@/components/pages/home/HeroArea/HeroName/DitherName/letterPose';
import { grabbedAttribute } from '@/components/pages/home/HeroArea/HeroName/hooks/useRubberLetters';
import { drawInkMask } from '@/components/pages/home/HeroArea/HeroName/inkMask';

const THRESHOLD_SIZE = 8;
// One dither dot per this share of the letter size, within bounds, in CSS
// pixels.
const LETTER_SIZE_PER_CELL = 76;
const MIN_CELL = 1;
const MAX_CELL = 2;
const RADIUS_PER_LETTER_SIZE = 0.85;
// A click or tap sends one ring of dither out through the letters.
const RIPPLE_SPEED_PER_LETTER_SIZE = 0.0042;
const RIPPLE_WIDTH_PER_LETTER_SIZE = 0.2;
const RIPPLE_LIFETIME_MS = 1100;
const MAX_FRAME_MS = 50;
// A level this close to its target has arrived.
const SETTLE = 0.004;
// A press shorter and stiller than this is a click, not a drag or a scroll.
const CLICK_MAX_MS = 280;
const CLICK_MAX_TRAVEL_PX = 6;

/** The part of the grid one letter's box covers. */
type LetterRegion = {
    left: number;
    top: number;
    // What the letter leans about: its CSS transform-origin.
    pivot: Point;
    firstColumn: number;
    firstRow: number;
    columns: number;
    rows: number;
};

/** The canvas a pulled letter carries with it. */
type LetterLayer = {
    canvas: HTMLCanvasElement;
    context: CanvasRenderingContext2D;
    image: ImageData;
};

type Grid = {
    cellSize: number;
    letterSize: number;
    cells: LetterCell[];
    regions: LetterRegion[];
    // How far each cell has dissolved, in the order of `cells`.
    levels: Float32Array;
    image: ImageData;
};

function offsetWithin(element: HTMLElement, ancestor: HTMLElement) {
    let left = 0;
    let top = 0;
    let current: HTMLElement | null = element;
    while (current && current !== ancestor) {
        left += current.offsetLeft;
        top += current.offsetTop;
        current = current.offsetParent as HTMLElement | null;
    }
    return { left, top };
}

/** Lays the grid over the canvas and finds the cells inside every letter. */
function buildGrid(
    canvas: HTMLCanvasElement,
    context: CanvasRenderingContext2D,
    stage: HTMLElement,
    surface: HTMLElement,
    letters: HTMLElement[]
): Grid | null {
    const letterSize = parseFloat(getComputedStyle(letters[0]).fontSize);
    const pixelRatio = window.devicePixelRatio || 1;
    const wantedCell = Math.min(
        MAX_CELL,
        Math.max(MIN_CELL, letterSize / LETTER_SIZE_PER_CELL)
    );
    // A whole number of device pixels, so every dot is the same size.
    const cellSize =
        Math.max(1, Math.round(wantedCell * pixelRatio)) / pixelRatio;
    const columns = Math.floor(surface.clientWidth / cellSize);
    const rows = Math.floor(surface.clientHeight / cellSize);
    if (columns === 0 || rows === 0) {
        return null;
    }
    const regions = letters.map((letter): LetterRegion => {
        const offset = offsetWithin(letter, stage);
        const left = offset.left - surface.offsetLeft;
        const top = offset.top - surface.offsetTop;
        const firstColumn = Math.floor(left / cellSize);
        const firstRow = Math.floor(top / cellSize);
        return {
            left,
            top,
            pivot: {
                x: left + letter.offsetWidth * 0.5,
                y: top + letter.offsetHeight * 0.8,
            },
            firstColumn,
            firstRow,
            columns:
                Math.ceil((left + letter.offsetWidth) / cellSize) - firstColumn,
            rows: Math.ceil((top + letter.offsetHeight) / cellSize) - firstRow,
        };
    });
    const cells = letters
        .flatMap((letter, letterIndex) => {
            const mask = drawInkMask(letter);
            const { left, top } = regions[letterIndex];
            return mask
                ? letterCells(mask, left, top, cellSize, letterIndex)
                : [];
        })
        .filter(
            ({ column, row }) =>
                column >= 0 && row >= 0 && column < columns && row < rows
        );

    canvas.width = columns;
    canvas.height = rows;
    canvas.style.width = `${columns * cellSize}px`;
    canvas.style.height = `${rows * cellSize}px`;
    return {
        cellSize,
        letterSize,
        cells,
        regions,
        levels: new Float32Array(cells.length),
        image: context.createImageData(columns, rows),
    };
}

/** Adds a canvas to `letter`, lined up with the grid the name rests on. */
function createLetterLayer(
    letter: HTMLElement,
    region: LetterRegion,
    cellSize: number
): LetterLayer | null {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) {
        return null;
    }
    canvas.width = region.columns;
    canvas.height = region.rows;
    canvas.className = styles.letterCanvas;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.left = `${region.firstColumn * cellSize - region.left}px`;
    canvas.style.top = `${region.firstRow * cellSize - region.top}px`;
    canvas.style.width = `${region.columns * cellSize}px`;
    canvas.style.height = `${region.rows * cellSize}px`;
    letter.append(canvas);
    return {
        canvas,
        context,
        image: context.createImageData(region.columns, region.rows),
    };
}

/** A letter's pull and lean from its inline transform, or null at rest. */
function readLetterPose(letter: HTMLElement): LetterPose | null {
    if (!letter.style.transform) {
        return null;
    }
    const matrix = new DOMMatrixReadOnly(letter.style.transform);
    return {
        offsetX: matrix.e,
        offsetY: matrix.f,
        rotationRadians: Math.atan2(matrix.b, matrix.a),
    };
}

function paintDot(
    image: ImageData,
    column: number,
    row: number,
    color: DitherColor
): void {
    const offset = (row * image.width + column) * 4;
    image.data[offset] = color[0];
    image.data[offset + 1] = color[1];
    image.data[offset + 2] = color[2];
    image.data[offset + 3] = 255;
}

/**
 * Lets the hero name dissolve into a fine dither around the pointer. The name
 * itself is untouched: `canvas`, laid over it, paints dots of the page's own
 * colour inside the letters, so they seem to thin out there, with a short wake
 * behind the pointer that heals back to solid type. A click or tap on the name
 * sends one ring of dither through it. A letter that useRubberLetters is
 * dragging or springing carries its dots along on a canvas of its own, and like
 * the rest dissolves only where the pointer is in range of it. The frame loop
 * runs only while something is changing. Returns a cleanup, or null when the
 * canvas or the letters are unavailable.
 */
export function startDitherName(
    canvas: HTMLCanvasElement,
    stage: HTMLElement,
    letters: HTMLElement[]
): (() => void) | null {
    const context = canvas.getContext('2d');
    const surface = canvas.parentElement;
    if (!context || !surface || letters.length === 0) {
        return null;
    }

    const thresholds = bayerThresholds(THRESHOLD_SIZE);
    let dotColor = readDitherColors(canvas).ink;
    // Built when the pointer first nears, and again after a resize or font load.
    let grid: Grid | null = null;
    // One per pulled letter, by its index.
    const letterLayers = new Map<number, LetterLayer>();
    let ripples: Ripple[] = [];
    // The pointer in client coordinates, now and on the last frame.
    let pointer: Point | null = null;
    let previousPointer: Point | null = null;
    let press: (Point & { at: number }) | null = null;
    let wasThemeFading = false;
    let lastFrameAt = 0;
    let frame = 0;

    const isAnyLetterHeld = () =>
        letters.some((letter) => letter.hasAttribute(grabbedAttribute));
    const removeLetterLayer = (letterIndex: number) => {
        letterLayers.get(letterIndex)?.canvas.remove();
        letterLayers.delete(letterIndex);
    };

    const animate = (now: number) => {
        frame = 0;
        grid ??= buildGrid(canvas, context, stage, surface, letters);
        if (!grid) {
            return;
        }
        // The page's background cross-fades when the theme switches, so follow
        // it to its final colour rather than keeping the one it started from.
        const isThemeFading =
            document.documentElement.getAnimations().length > 0;
        if (isThemeFading || wasThemeFading || !lastFrameAt) {
            dotColor = readDitherColors(canvas).ink;
        }
        wasThemeFading = isThemeFading;
        const elapsedMs = lastFrameAt
            ? Math.min(MAX_FRAME_MS, now - lastFrameAt)
            : 16;
        lastFrameAt = now;

        const { cellSize, letterSize, cells, levels, image, regions } = grid;
        const bounds = canvas.getBoundingClientRect();
        const toCanvas = (point: Point): Point => ({
            x: point.x - bounds.left,
            y: point.y - bounds.top,
        });
        const to = pointer && toCanvas(pointer);
        const from = previousPointer ? toCanvas(previousPointer) : to;
        previousPointer = pointer;
        const radius = letterSize * RADIUS_PER_LETTER_SIZE;

        for (const ripple of ripples) {
            ripple.ageMs += elapsedMs;
        }
        ripples = ripples.filter((ripple) => ripple.ageMs < RIPPLE_LIFETIME_MS);
        const pulls = letters.map((letter, letterIndex) => {
            const pose = readLetterPose(letter);
            if (!pose) {
                removeLetterLayer(letterIndex);
                return null;
            }
            const region = regions[letterIndex];
            const layer =
                letterLayers.get(letterIndex) ??
                createLetterLayer(letter, region, cellSize);
            if (!layer) {
                return null;
            }
            letterLayers.set(letterIndex, layer);
            layer.image.data.fill(0);
            return {
                layer,
                region,
                pointer: to && toRestingPoint(to, pose, region.pivot),
            };
        });
        const isAnyLetterPulled = pulls.some((pull) => pull !== null);

        let isChanging = ripples.length > 0 || isThemeFading;
        image.data.fill(0);
        cells.forEach(({ column, row, letterIndex }, index) => {
            const pull = pulls[letterIndex];
            const pathStart = pull ? pull.pointer : from;
            const pathEnd = pull ? pull.pointer : to;
            const x = (column + 0.5) * cellSize;
            const y = (row + 0.5) * cellSize;
            let target =
                pathStart && pathEnd
                    ? pointerDissolve(
                          distanceToPath(x, y, pathStart, pathEnd),
                          radius
                      )
                    : 0;
            for (const ripple of ripples) {
                const ringLevel = rippleLight(
                    Math.hypot(x - ripple.x, y - ripple.y),
                    ripple.ageMs * RIPPLE_SPEED_PER_LETTER_SIZE * letterSize,
                    RIPPLE_WIDTH_PER_LETTER_SIZE * letterSize,
                    DISSOLVE_PEAK * (1 - ripple.ageMs / RIPPLE_LIFETIME_MS)
                );
                target = Math.max(target, ringLevel);
            }
            const level = easeDissolve(levels[index], target, elapsedMs);
            levels[index] = level;
            isChanging ||= Math.abs(level - target) > SETTLE;

            const threshold =
                thresholds[
                    (row % THRESHOLD_SIZE) * THRESHOLD_SIZE +
                        (column % THRESHOLD_SIZE)
                ];
            if (level <= threshold) {
                return;
            }
            if (pull) {
                paintDot(
                    pull.layer.image,
                    column - pull.region.firstColumn,
                    row - pull.region.firstRow,
                    dotColor
                );
                return;
            }
            paintDot(image, column, row, dotColor);
        });
        context.putImageData(image, 0, 0);
        for (const layer of letterLayers.values()) {
            layer.context.putImageData(layer.image, 0, 0);
        }

        if (isChanging || isAnyLetterPulled) {
            wake();
            return;
        }
        lastFrameAt = 0;
    };
    const wake = () => {
        frame ||= requestAnimationFrame(animate);
    };

    const isNearName = (point: Point) => {
        const bounds = surface.getBoundingClientRect();
        const reach = bounds.height;
        return (
            point.x > bounds.left - reach &&
            point.x < bounds.right + reach &&
            point.y > bounds.top - reach &&
            point.y < bounds.bottom + reach
        );
    };
    const onPointerMove = (event: PointerEvent) => {
        const isHolding = isAnyLetterHeld();
        // A finger that moves without holding a letter is scrolling.
        if (event.pointerType === 'touch' && !isHolding) {
            return;
        }
        const point = { x: event.clientX, y: event.clientY };
        const wasNear = pointer !== null;
        pointer = isHolding || isNearName(point) ? point : null;
        if (pointer || wasNear) {
            wake();
        }
    };
    const onPointerLeavePage = () => {
        if (pointer) {
            pointer = null;
            wake();
        }
    };
    const onPointerDown = (event: PointerEvent) => {
        press =
            event.button === 0
                ? { x: event.clientX, y: event.clientY, at: event.timeStamp }
                : null;
    };
    const onPointerCancel = () => {
        press = null;
        onPointerLeavePage();
    };
    const onPointerUp = (event: PointerEvent) => {
        // A lifted finger is no longer pointing at anything.
        if (event.pointerType === 'touch') {
            onPointerLeavePage();
        }
        const isClick =
            press !== null &&
            event.timeStamp - press.at < CLICK_MAX_MS &&
            Math.hypot(event.clientX - press.x, event.clientY - press.y) <
                CLICK_MAX_TRAVEL_PX;
        press = null;
        if (!isClick) {
            return;
        }
        const bounds = canvas.getBoundingClientRect();
        ripples.push({
            x: event.clientX - bounds.left,
            y: event.clientY - bounds.top,
            ageMs: 0,
        });
        wake();
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener(
        'pointerleave',
        onPointerLeavePage
    );
    stage.addEventListener('pointerdown', onPointerDown, { passive: true });
    stage.addEventListener('pointerup', onPointerUp, { passive: true });
    stage.addEventListener('pointercancel', onPointerCancel);

    const forgetGrid = () => {
        grid = null;
        letters.forEach((_, letterIndex) => removeLetterLayer(letterIndex));
        context.clearRect(0, 0, canvas.width, canvas.height);
    };
    const resizeObserver = new ResizeObserver(forgetGrid);
    resizeObserver.observe(stage);
    document.fonts?.addEventListener('loadingdone', forgetGrid);

    // Repaint any dots on show in the new colour (animate reads it).
    const onThemeChange = () => {
        if (grid) {
            lastFrameAt = 0;
            wake();
        }
    };
    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
    });
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    colorSchemeQuery.addEventListener('change', onThemeChange);

    return () => {
        cancelAnimationFrame(frame);
        letters.forEach((_, letterIndex) => removeLetterLayer(letterIndex));
        window.removeEventListener('pointermove', onPointerMove);
        document.documentElement.removeEventListener(
            'pointerleave',
            onPointerLeavePage
        );
        stage.removeEventListener('pointerdown', onPointerDown);
        stage.removeEventListener('pointerup', onPointerUp);
        stage.removeEventListener('pointercancel', onPointerCancel);
        resizeObserver.disconnect();
        document.fonts?.removeEventListener('loadingdone', forgetGrid);
        themeObserver.disconnect();
        colorSchemeQuery.removeEventListener('change', onThemeChange);
    };
}
