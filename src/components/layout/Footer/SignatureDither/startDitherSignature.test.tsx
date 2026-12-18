import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    columnActivity,
    decorativeDayLevels,
} from '@/components/layout/Footer/SignatureDither/ditherActivity';
import { githubActivityDays } from '@/components/layout/Footer/SignatureDither/contents';
import { watchGithubActivity } from '@/components/layout/Footer/SignatureDither/githubActivityStore';
import { readDitherColors } from '@/components/layout/Footer/SignatureDither/readDitherColors';
import { startDitherSignature } from '@/components/layout/Footer/SignatureDither/startDitherSignature';

// Every frame the engine renders, recorded with what it asked to draw.
type RenderedFrame = {
    columns: number;
    activity: number[];
    lampStrength: number;
    rippleCount: number;
    ink: number[];
};
const frames: RenderedFrame[] = [];
vi.mock(
    '@/components/layout/Footer/SignatureDither/renderDitherPixels',
    () => ({
        renderDitherPixels: vi.fn(
            (
                _pixels: Uint8ClampedArray,
                scene: {
                    columns: number;
                    activity: Float32Array;
                    lamp: { strength: number };
                    ripples: unknown[];
                    ink: number[];
                }
            ) => {
                frames.push({
                    columns: scene.columns,
                    activity: Array.from(scene.activity),
                    lampStrength: scene.lamp.strength,
                    rippleCount: scene.ripples.length,
                    ink: [...scene.ink],
                });
            }
        ),
    })
);
// jsdom has no canvas backend, so the letters "cover" every cell.
vi.mock('@/components/layout/Footer/SignatureDither/coverageMask', () => ({
    createCoverageMask: vi.fn((columns: number, rows: number) =>
        new Float32Array(columns * rows).fill(1)
    ),
}));
vi.mock('@/components/layout/Footer/SignatureDither/readDitherColors', () => ({
    readDitherColors: vi.fn(() => ({
        ink: [1, 2, 3],
        highlight: [4, 5, 6],
    })),
}));
const mockedReadColors = vi.mocked(readDitherColors);
let deliverLevels: (levels: number[]) => void = () => {};
const stopWatching = vi.fn();
vi.mock(
    '@/components/layout/Footer/SignatureDither/githubActivityStore',
    () => ({
        watchGithubActivity: vi.fn(
            (_target: Element, onLevels: (levels: number[]) => void) => {
                deliverLevels = onLevels;
                return stopWatching;
            }
        ),
    })
);

let pendingFrames = new Map<number, FrameRequestCallback>();
let nextFrameId = 1;
let frameTime = 0;

function runFrame(stepMs = 16) {
    frameTime += stepMs;
    const callbacks = [...pendingFrames.values()];
    pendingFrames = new Map();
    callbacks.forEach((callback) => callback(frameTime));
}

function runFramesFor(durationMs: number) {
    for (let elapsed = 0; elapsed < durationMs; elapsed += 16) {
        runFrame();
    }
}

function runFramesUntilIdle(limit = 2000) {
    for (let i = 0; i < limit && pendingFrames.size > 0; i++) {
        runFrame();
    }
}

// Lets MutationObserver callbacks (the theme watch) run.
const flushObservers = () => new Promise((resolve) => setTimeout(resolve, 0));

function stubMedia({ canHover = true, reduceMotion = false } = {}) {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
        matches:
            (query === '(hover: hover) and (pointer: fine)' && canHover) ||
            (query === '(prefers-reduced-motion: reduce)' && reduceMotion),
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
    }));
}

let resizeCallbacks: (() => void)[] = [];
const drawImage = vi.fn();

function fakeContext() {
    return {
        clearRect: vi.fn(),
        drawImage,
        putImageData: vi.fn(),
        imageSmoothingEnabled: true,
        createImageData: (width: number, height: number) => ({
            width,
            height,
            data: new Uint8ClampedArray(width * height * 4),
        }),
    } as unknown as CanvasRenderingContext2D;
}

const stops: (() => void)[] = [];

function startDither({ hasContext = true } = {}) {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
        () => (hasContext ? fakeContext() : null) as never
    );
    const canvas = document.createElement('canvas');
    Object.defineProperty(canvas, 'clientWidth', { value: 1200 });
    Object.defineProperty(canvas, 'clientHeight', { value: 170 });
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 500,
        right: 1200,
        bottom: 670,
        width: 1200,
        height: 170,
        x: 0,
        y: 500,
        toJSON: () => ({}),
    });
    const surface = document.createElement('div');
    surface.append(canvas);
    document.body.append(surface);
    const stop = startDitherSignature(canvas, surface);
    if (stop) {
        stops.push(stop);
    }
    return { canvas, surface, stop };
}

/** Reports the canvas's size, as the ResizeObserver does once it is laid out. */
function measure() {
    resizeCallbacks.forEach((callback) => callback());
}

function movePointer(clientX: number, clientY: number) {
    window.dispatchEvent(new MouseEvent('pointermove', { clientX, clientY }));
}

const lastFrame = () => frames[frames.length - 1];

describe('startDitherSignature', () => {
    beforeEach(() => {
        frames.length = 0;
        pendingFrames = new Map();
        frameTime = 0;
        resizeCallbacks = [];
        drawImage.mockClear();
        stopWatching.mockClear();
        mockedReadColors.mockClear();
        vi.stubGlobal(
            'requestAnimationFrame',
            (callback: FrameRequestCallback) => {
                const id = nextFrameId++;
                pendingFrames.set(id, callback);
                return id;
            }
        );
        vi.stubGlobal('cancelAnimationFrame', (id: number) => {
            pendingFrames.delete(id);
        });
        vi.stubGlobal(
            'ResizeObserver',
            class {
                constructor(callback: () => void) {
                    resizeCallbacks.push(callback);
                }
                observe() {}
                disconnect() {}
            }
        );
        stubMedia();
    });

    afterEach(() => {
        stops.splice(0).forEach((stop) => stop());
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
        document.body.innerHTML = '';
    });

    it('returns null without a 2D context', () => {
        expect(startDither({ hasContext: false }).stop).toBeNull();
    });

    it('draws the decorative calendar once the canvas is measured', () => {
        startDither();
        expect(frames).toHaveLength(0);

        measure();

        expect(frames).toHaveLength(1);
        expect(drawImage).toHaveBeenCalledTimes(1);
        const { columns, activity } = lastFrame();
        expect(activity).toEqual(
            Array.from(
                columnActivity(columns, decorativeDayLevels(githubActivityDays))
            )
        );
        expect(pendingFrames.size, 'a still footer runs no loop').toBe(0);
    });

    it('shows a calendar that arrives before the first draw at once', () => {
        startDither();
        const levels = new Array(githubActivityDays).fill(4);
        deliverLevels(levels);
        measure();

        expect(lastFrame().activity.every((value) => value === 1)).toBe(true);
        expect(pendingFrames.size).toBe(0);
    });

    it('fades onto the real calendar, then stops', () => {
        startDither();
        measure();
        const levels = new Array(githubActivityDays).fill(0);
        deliverLevels(levels);

        runFrame();
        const firstFade = lastFrame().activity;
        expect(firstFade.some((value) => value > 0)).toBe(true);

        runFramesUntilIdle();
        expect(lastFrame().activity.every((value) => value === 0)).toBe(true);
        expect(pendingFrames.size).toBe(0);
    });

    it('lights the lamp as the pointer nears, and lets it fade when it leaves', () => {
        startDither();
        measure();

        movePointer(600, 580);
        runFramesFor(2500);
        expect(lastFrame().lampStrength).toBeGreaterThan(0.95);
        expect(pendingFrames.size, 'the sweep drifts while lit').toBe(1);

        movePointer(600, 50);
        runFramesUntilIdle();
        expect(lastFrame().lampStrength).toBe(0);
        expect(pendingFrames.size).toBe(0);
    });

    it('swells the lamp gradually instead of snapping on', () => {
        startDither();
        measure();

        movePointer(600, 580);
        runFrame();

        expect(lastFrame().lampStrength).toBeGreaterThan(0);
        expect(lastFrame().lampStrength).toBeLessThan(0.5);
    });

    it('never tracks the pointer on a touch screen', () => {
        stubMedia({ canHover: false });
        startDither();
        measure();

        movePointer(600, 580);

        expect(pendingFrames.size).toBe(0);
    });

    it('sends out a ripple on a click or tap, which dies away', () => {
        stubMedia({ canHover: false });
        const { surface } = startDither();
        measure();

        surface.dispatchEvent(
            new MouseEvent('pointerdown', { clientX: 300, clientY: 560 })
        );
        runFrame();
        expect(lastFrame().rippleCount).toBe(1);

        runFramesUntilIdle();
        expect(lastFrame().rippleCount).toBe(0);
        expect(pendingFrames.size).toBe(0);
    });

    it('keeps only a few ripples at once', () => {
        const { surface } = startDither();
        measure();

        for (let i = 0; i < 8; i++) {
            surface.dispatchEvent(
                new MouseEvent('pointerdown', {
                    clientX: 100 * i,
                    clientY: 560,
                })
            );
        }
        runFrame();

        expect(lastFrame().rippleCount).toBe(4);
    });

    it('sends no ripples under reduced motion', () => {
        stubMedia({ reduceMotion: true });
        const { surface } = startDither();
        measure();

        surface.dispatchEvent(
            new MouseEvent('pointerdown', { clientX: 300, clientY: 560 })
        );

        expect(pendingFrames.size).toBe(0);
    });

    it('holds the lamp still under reduced motion once it settles', () => {
        stubMedia({ reduceMotion: true });
        startDither();
        measure();

        movePointer(600, 580);
        runFramesUntilIdle();

        expect(lastFrame().lampStrength).toBeGreaterThan(0.95);
        expect(pendingFrames.size).toBe(0);
    });

    it('redraws in the new colours when the theme switches', async () => {
        startDither();
        measure();
        const drawn = frames.length;

        document.documentElement.dataset.theme = 'dark';
        await flushObservers();

        expect(mockedReadColors).toHaveBeenCalledTimes(2);
        expect(frames.length).toBe(drawn + 1);
    });

    it('stops listening and watching when cleaned up', () => {
        const { stop } = startDither();
        measure();

        stop?.();
        movePointer(600, 580);

        expect(stopWatching).toHaveBeenCalledTimes(1);
        expect(pendingFrames.size).toBe(0);
        expect(watchGithubActivity).toHaveBeenCalled();
    });
});
