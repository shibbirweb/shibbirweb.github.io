import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    grabbedAttribute,
    inkHoverAttribute,
    useRubberLetters,
} from '@/components/pages/home/HeroArea/HeroName/hooks/useRubberLetters';
import {
    drawInkMask,
    InkMask,
} from '@/components/pages/home/HeroArea/HeroName/inkMask';

vi.mock(
    '@/components/pages/home/HeroArea/HeroName/inkMask',
    async (importOriginal) => ({
        ...(await importOriginal<
            typeof import('@/components/pages/home/HeroArea/HeroName/inkMask')
        >()),
        drawInkMask: vi.fn(),
    })
);

// Each letter's box on screen is 100 x 100; the ink is its left half, so
// x < 50 is on the letter's shape and x > 50 is the empty part of its box.
const LETTER_SIZE = 100;

function leftHalfInk(): InkMask {
    const alpha = new Uint8ClampedArray(LETTER_SIZE * LETTER_SIZE);
    for (let y = 0; y < LETTER_SIZE; y++) {
        for (let x = 0; x < LETTER_SIZE / 2; x++) {
            alpha[y * LETTER_SIZE + x] = 255;
        }
    }
    return { width: LETTER_SIZE, height: LETTER_SIZE, alpha };
}

let pendingFrames = new Map<number, FrameRequestCallback>();
let nextFrameId = 1;
let frameTime = 0;

function runFramesUntilSettled(limit = 2000) {
    for (let i = 0; i < limit && pendingFrames.size > 0; i++) {
        frameTime += 16;
        const frames = [...pendingFrames.values()];
        pendingFrames = new Map();
        frames.forEach((callback) => callback(frameTime));
    }
}

function stubMedia({
    canHover = true,
    reduceMotion = false,
}: {
    canHover?: boolean;
    reduceMotion?: boolean;
}) {
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
        matches:
            (query.includes('hover: hover') && canHover) ||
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

/** Builds a two-letter name, each letter a 100 x 100 box side by side. */
function buildName() {
    const name = document.createElement('h1');
    const letters = ['S', 'h'].map((character, index) => {
        const letter = document.createElement('span');
        letter.dataset.letter = '';
        letter.textContent = character;
        letter.getBoundingClientRect = () =>
            ({
                left: index * LETTER_SIZE,
                top: 0,
                right: (index + 1) * LETTER_SIZE,
                bottom: LETTER_SIZE,
                x: index * LETTER_SIZE,
                y: 0,
                width: LETTER_SIZE,
                height: LETTER_SIZE,
            }) as DOMRect;
        letter.setPointerCapture = vi.fn();
        name.append(letter);
        return letter;
    });
    document.body.append(name);
    return { name, letters };
}

function pointer(
    target: Element,
    type: string,
    clientX: number,
    clientY: number,
    pointerType = 'mouse'
) {
    // jsdom has no PointerEvent, so a MouseEvent stands in, carrying the
    // pointerType the hook reads to tell a finger from a mouse.
    const event = new MouseEvent(type, {
        clientX,
        clientY,
        button: 0,
        bubbles: true,
    });
    Object.defineProperty(event, 'pointerType', { value: pointerType });
    target.dispatchEvent(event);
}

function finger(
    target: Element,
    type: string,
    clientX: number,
    clientY: number
) {
    pointer(target, type, clientX, clientY, 'touch');
}

/**
 * Fires a cancelable touchstart at a point and reports whether the hook
 * cancelled it, which is what stops the page from scrolling under the finger.
 */
function touchStartIsCancelled(
    target: Element,
    clientX: number,
    clientY: number
) {
    const event = new Event('touchstart', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'changedTouches', {
        value: [{ clientX, clientY }],
    });
    target.dispatchEvent(event);
    return event.defaultPrevented;
}

function renderRubber() {
    const { name, letters } = buildName();
    const hook = renderHook(() => useRubberLetters({ current: name }));
    return { ...hook, name, letters };
}

// The shared setup only provides a ResizeObserver when jsdom lacks one, with
// vi.stubGlobal, so vi.unstubAllGlobals() below would remove it after the
// first test. Each test stubs its own instead.
class InertResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
}

describe('useRubberLetters', () => {
    beforeEach(() => {
        vi.stubGlobal('ResizeObserver', InertResizeObserver);
        pendingFrames = new Map();
        nextFrameId = 1;
        frameTime = 0;
        vi.stubGlobal(
            'requestAnimationFrame',
            vi.fn((callback: FrameRequestCallback) => {
                const id = nextFrameId++;
                pendingFrames.set(id, callback);
                return id;
            })
        );
        vi.stubGlobal(
            'cancelAnimationFrame',
            vi.fn((id: number) => pendingFrames.delete(id))
        );
        vi.mocked(drawInkMask).mockReturnValue(leftHalfInk());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    describe('with a mouse', () => {
        it('shows the grab cursor only while the pointer is on the ink', () => {
            stubMedia({});
            const { letters } = renderRubber();
            const [first] = letters;

            pointer(first, 'pointermove', 20, 50);
            expect(first).toHaveAttribute(inkHoverAttribute);

            pointer(first, 'pointermove', 80, 50);
            expect(first).not.toHaveAttribute(inkHoverAttribute);
        });

        it('moves the grab cursor to whichever letter is under the pointer', () => {
            stubMedia({});
            const { letters } = renderRubber();
            const [first, second] = letters;

            pointer(first, 'pointermove', 20, 50);
            pointer(second, 'pointermove', 120, 50);

            expect(first).not.toHaveAttribute(inkHoverAttribute);
            expect(second).toHaveAttribute(inkHoverAttribute);
        });

        it('clears the grab cursor when the pointer leaves the name', () => {
            stubMedia({});
            const { name, letters } = renderRubber();

            pointer(letters[0], 'pointermove', 20, 50);
            name.dispatchEvent(new MouseEvent('pointerleave'));

            expect(letters[0]).not.toHaveAttribute(inkHoverAttribute);
        });

        it('pulls a letter grabbed by its shape along with the pointer', () => {
            stubMedia({});
            const [first] = renderRubber().letters;

            pointer(first, 'pointerdown', 20, 50);
            pointer(first, 'pointermove', 120, 110);

            expect(first).toHaveAttribute(grabbedAttribute);
            expect(first.setPointerCapture).toHaveBeenCalled();
            expect(first.style.transform).toMatch(/^translate\(/);
            expect(first.style.transform).toMatch(/rotate\(/);
        });

        it('pulls with a soft resistance, so the letter trails the pointer', () => {
            stubMedia({});
            const [first] = renderRubber().letters;

            pointer(first, 'pointerdown', 20, 50);
            pointer(first, 'pointermove', 420, 50);

            const pulledX = Number(
                /translate\(([-\d.]+)px/.exec(first.style.transform)?.[1]
            );
            expect(pulledX).toBeGreaterThan(0);
            expect(pulledX).toBeLessThan(400);
        });

        it('does not pick a letter up by the empty part of its box', () => {
            stubMedia({});
            const [first] = renderRubber().letters;

            pointer(first, 'pointerdown', 80, 50);
            pointer(first, 'pointermove', 180, 110);

            expect(first).not.toHaveAttribute(grabbedAttribute);
            expect(first.style.transform).toBe('');
        });

        it('springs a released letter back home and clears its transform', () => {
            stubMedia({});
            const [first] = renderRubber().letters;

            pointer(first, 'pointerdown', 20, 50);
            pointer(first, 'pointermove', 140, 120);
            pointer(first, 'pointerup', 140, 120);

            expect(first).not.toHaveAttribute(grabbedAttribute);
            expect(first.style.transform).not.toBe('');

            runFramesUntilSettled();

            expect(first.style.transform).toBe('');
        });

        it('can catch a letter again anywhere on it while it springs back', () => {
            stubMedia({});
            const [first] = renderRubber().letters;

            pointer(first, 'pointerdown', 20, 50);
            pointer(first, 'pointermove', 140, 120);
            pointer(first, 'pointerup', 140, 120);
            pointer(first, 'pointerdown', 80, 50);

            expect(first).toHaveAttribute(grabbedAttribute);
        });

        it('lets go of everything when it unmounts', () => {
            stubMedia({});
            const { letters, unmount } = renderRubber();
            const [first] = letters;
            pointer(first, 'pointermove', 20, 50);
            pointer(first, 'pointerdown', 20, 50);
            pointer(first, 'pointermove', 140, 120);

            unmount();

            expect(first.style.transform).toBe('');
            expect(first).not.toHaveAttribute(grabbedAttribute);
            expect(first).not.toHaveAttribute(inkHoverAttribute);
            pointer(first, 'pointerdown', 20, 50);
            expect(first).not.toHaveAttribute(grabbedAttribute);
        });
    });

    describe('on touch', () => {
        it('pulls a letter dragged by a finger and springs it back home', () => {
            stubMedia({ canHover: false });
            const [first] = renderRubber().letters;

            finger(first, 'pointerdown', 20, 50);
            finger(first, 'pointermove', 140, 120);

            expect(first).toHaveAttribute(grabbedAttribute);
            expect(first.style.transform).toMatch(/^translate\(/);

            finger(first, 'pointerup', 140, 120);
            runFramesUntilSettled();

            expect(first).not.toHaveAttribute(grabbedAttribute);
            expect(first.style.transform).toBe('');
        });

        it('gives a fingertip more room around the ink than a mouse', () => {
            stubMedia({ canHover: false });
            const [first, second] = renderRubber().letters;

            // 8px right of the ink's edge (x = 49): near enough for a finger,
            // too far for a mouse.
            finger(first, 'pointerdown', 57, 50);
            pointer(second, 'pointerdown', 157, 50);

            expect(first).toHaveAttribute(grabbedAttribute);
            expect(second).not.toHaveAttribute(grabbedAttribute);
        });

        it('does not pick a letter up by a finger well clear of its ink', () => {
            stubMedia({ canHover: false });
            const [first] = renderRubber().letters;

            finger(first, 'pointerdown', 90, 50);
            finger(first, 'pointermove', 190, 110);

            expect(first).not.toHaveAttribute(grabbedAttribute);
            expect(first.style.transform).toBe('');
        });

        it('stops the page scrolling only when the finger lands on the ink', () => {
            stubMedia({ canHover: false });
            const [first] = renderRubber().letters;

            expect(touchStartIsCancelled(first, 20, 50)).toBe(true);
            expect(touchStartIsCancelled(first, 90, 50)).toBe(false);
        });

        it('lets the page scroll again once it unmounts', () => {
            stubMedia({ canHover: false });
            const { letters, unmount } = renderRubber();

            unmount();

            expect(touchStartIsCancelled(letters[0], 20, 50)).toBe(false);
        });
    });

    it('does nothing for visitors who prefer reduced motion', () => {
        stubMedia({ reduceMotion: true });
        const [first] = renderRubber().letters;

        pointer(first, 'pointermove', 20, 50);
        pointer(first, 'pointerdown', 20, 50);
        pointer(first, 'pointermove', 140, 120);

        expect(first).not.toHaveAttribute(inkHoverAttribute);
        expect(first).not.toHaveAttribute(grabbedAttribute);
        expect(first.style.transform).toBe('');
        expect(touchStartIsCancelled(first, 20, 50)).toBe(false);
    });
});
