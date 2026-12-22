import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DitherColor } from '@/components/layout/Footer/SignatureDither/renderDitherPixels';
import { startDitherName } from '@/components/pages/home/HeroArea/HeroName/DitherName/startDitherName';
import { grabbedAttribute } from '@/components/pages/home/HeroArea/HeroName/hooks/useRubberLetters';

// Two solid letters, each a 100 x 100 box, side by side. At this size and a
// pixel ratio of 1, one dither cell is one CSS pixel.
const LETTER_SIZE = 100;

let pageColor: DitherColor = [10, 10, 10];

vi.mock('@/components/layout/Footer/SignatureDither/readDitherColors', () => ({
    readDitherColors: () => ({ ink: pageColor, highlight: pageColor }),
}));

vi.mock('@/components/pages/home/HeroArea/HeroName/inkMask', () => ({
    drawInkMask: () => ({
        width: 100,
        height: 100,
        alpha: new Uint8ClampedArray(100 * 100).fill(255),
    }),
}));

let pendingFrames = new Map<number, FrameRequestCallback>();
let nextFrameId = 1;
let frameTime = 0;
let runningAnimations: unknown[] = [];
let resizeCallbacks: (() => void)[] = [];
let stop: (() => void) | null = null;

function runFrames(limit = 400) {
    for (let i = 0; i < limit && pendingFrames.size > 0; i++) {
        frameTime += 16;
        const callbacks = [...pendingFrames.values()];
        pendingFrames = new Map();
        callbacks.forEach((callback) => callback(frameTime));
    }
}

// Lets MutationObserver callbacks (the theme watch) run.
const flushObservers = () => new Promise((resolve) => setTimeout(resolve, 0));

/** The last image each canvas was given. */
const shownImages = new Map<HTMLCanvasElement, Uint8ClampedArray>();

function readDots(canvas: HTMLCanvasElement | null) {
    const data = canvas && shownImages.get(canvas);
    let count = 0;
    let color: number[] | null = null;
    if (data) {
        for (let offset = 0; offset < data.length; offset += 4) {
            if (data[offset + 3] > 0) {
                count++;
                color ??= Array.from(data.slice(offset, offset + 3));
            }
        }
    }
    return { count, color };
}

/** Reads only the translation, which is all these tests pull letters by. */
class TranslationMatrix {
    a = 1;
    b = 0;
    e: number;
    f: number;
    constructor(transform: string) {
        const [x, y] = (transform.match(/-?[\d.]+/g) ?? []).map(Number);
        this.e = x;
        this.f = y;
    }
}

function defineSize(element: HTMLElement, sizes: Record<string, number>) {
    for (const [property, value] of Object.entries(sizes)) {
        Object.defineProperty(element, property, { value });
    }
}

function start({ hasContext = true, letterCount = 2 } = {}) {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
        function (this: HTMLCanvasElement) {
            if (!hasContext) {
                return null;
            }
            return {
                clearRect: () => shownImages.delete(this),
                createImageData: (width: number, height: number) => ({
                    width,
                    height,
                    data: new Uint8ClampedArray(width * height * 4),
                }),
                putImageData: (image: ImageData) =>
                    shownImages.set(this, image.data.slice()),
            };
        } as never
    );
    const stage = document.createElement('div');
    const surface = document.createElement('div');
    const canvas = document.createElement('canvas');
    const width = LETTER_SIZE * 2;
    defineSize(surface, { clientWidth: width, clientHeight: LETTER_SIZE });
    vi.spyOn(surface, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(0, 0, width, LETTER_SIZE)
    );
    surface.append(canvas);
    stage.append(surface);
    const letters = Array.from({ length: letterCount }, (_, index) => {
        const letter = document.createElement('span');
        letter.style.fontSize = `${LETTER_SIZE}px`;
        defineSize(letter, {
            offsetLeft: index * LETTER_SIZE,
            offsetTop: 0,
            offsetWidth: LETTER_SIZE,
            offsetHeight: LETTER_SIZE,
        });
        stage.append(letter);
        return letter;
    });
    document.body.append(stage);
    stop = startDitherName(canvas, stage, letters);
    return { canvas, stage, letters };
}

function movePointer(clientX: number, clientY: number, pointerType = 'mouse') {
    const event = new MouseEvent('pointermove', { clientX, clientY });
    Object.defineProperty(event, 'pointerType', { value: pointerType });
    window.dispatchEvent(event);
}

function press(target: HTMLElement, type: string, x: number, y: number) {
    target.dispatchEvent(
        new MouseEvent(type, { clientX: x, clientY: y, bubbles: true })
    );
}

describe('startDitherName', () => {
    beforeEach(() => {
        pageColor = [10, 10, 10];
        pendingFrames = new Map();
        runningAnimations = [];
        resizeCallbacks = [];
        shownImages.clear();
        vi.stubGlobal(
            'requestAnimationFrame',
            (callback: FrameRequestCallback) => {
                pendingFrames.set(nextFrameId, callback);
                return nextFrameId++;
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
        vi.stubGlobal('DOMMatrixReadOnly', TranslationMatrix);
        vi.stubGlobal(
            'DOMRect',
            class {
                left: number;
                top: number;
                right: number;
                bottom: number;
                constructor(
                    public x: number,
                    public y: number,
                    public width: number,
                    public height: number
                ) {
                    this.left = x;
                    this.top = y;
                    this.right = x + width;
                    this.bottom = y + height;
                }
            }
        );
        Object.defineProperty(document.documentElement, 'getAnimations', {
            configurable: true,
            value: () => runningAnimations,
        });
    });

    afterEach(() => {
        stop?.();
        stop = null;
        document.body.replaceChildren();
        delete document.documentElement.dataset.theme;
        Reflect.deleteProperty(document.documentElement, 'getAnimations');
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
    });

    it('does nothing without a 2D context or letters', () => {
        start({ hasContext: false });
        expect(stop).toBeNull();

        start({ letterCount: 0 });
        expect(stop).toBeNull();
    });

    it('leaves the name plain, and runs nothing, until the pointer nears', () => {
        const { canvas } = start();
        expect(pendingFrames.size).toBe(0);

        movePointer(1000, 1000);

        expect(pendingFrames.size).toBe(0);
        expect(readDots(canvas).count).toBe(0);
    });

    it('dithers around the pointer, then rests', () => {
        const { canvas } = start();

        movePointer(50, 50);
        runFrames();

        const dots = readDots(canvas);
        expect(dots.count).toBeGreaterThan(0);
        // An open pattern, never most of the letter.
        expect(dots.count).toBeLessThan(LETTER_SIZE ** 2 * 0.6);
        expect(dots.color).toEqual([10, 10, 10]);
        expect(pendingFrames.size).toBe(0);
    });

    it('heals back to plain type when the pointer leaves', () => {
        const { canvas } = start();
        movePointer(50, 50);
        runFrames();

        movePointer(1000, 1000);
        runFrames();

        expect(readDots(canvas).count).toBe(0);
        expect(pendingFrames.size).toBe(0);
    });

    it('ignores a finger that is only scrolling', () => {
        start();

        movePointer(50, 50, 'touch');

        expect(pendingFrames.size).toBe(0);
    });

    it('sends a ring of dither out from a click, which then clears', () => {
        const { canvas, stage } = start();

        press(stage, 'pointerdown', 100, 50);
        press(stage, 'pointerup', 100, 50);
        runFrames(15);
        expect(readDots(canvas).count).toBeGreaterThan(0);

        runFrames();
        expect(readDots(canvas).count).toBe(0);
        expect(pendingFrames.size).toBe(0);
    });

    it('sends no ring when the press was a drag', () => {
        const { stage } = start();

        press(stage, 'pointerdown', 100, 50);
        press(stage, 'pointerup', 160, 50);

        expect(pendingFrames.size).toBe(0);
    });

    it('dithers a held letter only while the pointer is in range of it', () => {
        const { letters } = start();
        const letter = letters[1];
        const letterDots = () => readDots(letter.querySelector('canvas'));
        letter.setAttribute(grabbedAttribute, '');
        letter.style.transform = 'translate(0px, 500px)';

        movePointer(150, 550);
        runFrames(60);
        expect(letterDots().count).toBeGreaterThan(0);

        movePointer(150, 2000);
        runFrames(200);
        expect(letter.querySelector('canvas')).not.toBeNull();
        expect(letterDots().count).toBe(0);

        movePointer(150, 550);
        runFrames(60);
        expect(letterDots().count).toBeGreaterThan(0);
    });

    it('takes the canvas off a letter once it is home', () => {
        const { letters } = start();
        letters[0].setAttribute(grabbedAttribute, '');
        letters[0].style.transform = 'translate(20px, 0px)';
        movePointer(70, 50);
        runFrames(5);
        expect(letters[0].querySelector('canvas')).not.toBeNull();

        letters[0].removeAttribute(grabbedAttribute);
        letters[0].style.removeProperty('transform');
        runFrames();

        expect(letters[0].querySelector('canvas')).toBeNull();
        expect(pendingFrames.size).toBe(0);
    });

    it('follows the page colour through the theme fade to its final value', async () => {
        const { canvas } = start();
        movePointer(50, 50);
        runFrames();

        // The switch: the colour still reads as the old one as the fade starts.
        runningAnimations = [{}];
        document.documentElement.dataset.theme = 'light';
        await flushObservers();
        runFrames(1);
        pageColor = [120, 120, 120];
        runFrames(1);
        expect(readDots(canvas).color).toEqual([120, 120, 120]);

        runningAnimations = [];
        pageColor = [237, 237, 237];
        runFrames();

        expect(readDots(canvas).color).toEqual([237, 237, 237]);
        expect(pendingFrames.size).toBe(0);
    });

    it('clears the dots on a resize and draws them again on the next move', () => {
        const { canvas } = start();
        movePointer(50, 50);
        runFrames();

        resizeCallbacks.forEach((callback) => callback());
        expect(readDots(canvas).count).toBe(0);

        movePointer(52, 50);
        runFrames();
        expect(readDots(canvas).count).toBeGreaterThan(0);
    });

    it('stops listening and clears up after itself', () => {
        const { letters } = start();
        letters[0].style.transform = 'translate(20px, 0px)';
        movePointer(50, 50);
        runFrames(3);

        stop?.();
        stop = null;

        expect(letters[0].querySelector('canvas')).toBeNull();
        expect(pendingFrames.size).toBe(0);
        movePointer(60, 50);
        expect(pendingFrames.size).toBe(0);
    });
});
