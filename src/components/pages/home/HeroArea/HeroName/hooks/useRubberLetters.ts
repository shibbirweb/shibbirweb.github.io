'use client';

import { RefObject, useEffect } from 'react';
import {
    drawInkMask,
    InkMask,
    isInkNear,
} from '@/components/pages/home/HeroArea/HeroName/inkMask';
import { registerLetterEffectSurfaces } from '@/components/pages/home/HeroArea/HeroName/letterEffectSurfaces';
import {
    isSpringAtRest,
    leanDegrees,
    SpringState,
    stepSpring,
} from '@/components/pages/home/HeroArea/HeroName/spring';

/** The selector for the letters that can be grabbed. */
export const rubberLetterSelector = '[data-letter]';
/** Set on a letter while it is held, for the grabbing cursor and stacking. */
export const grabbedAttribute = 'data-grabbed';
/**
 * Set on the letter whose ink is under the pointer, so the grab cursor shows
 * only over the letter's shape, not the empty parts of its box.
 */
export const inkHoverAttribute = 'data-ink';

/** How close to a stroke, in pixels, a mouse still counts as on the letter. */
const inkTolerancePx = 3;
/** A fingertip is far less precise than a mouse, so it gets more room. */
const touchInkTolerancePx = 10;

/** The pull eases off with distance, so a letter can't be dragged far away. */
const pullSoftnessPx = 260;
/** Longest frame step the spring takes, so a slow frame can't fling a letter. */
const maxStepSeconds = 1 / 30;

interface LetterMotion {
    spring: SpringState;
    pointerId: number | null;
    /** Where the pointer was, minus the letter's offset, when it was grabbed. */
    grabX: number;
    grabY: number;
    lastClientX: number;
    lastClientY: number;
    lastMoveAt: number;
}

function softPull(distance: number): number {
    return distance / (1 + Math.abs(distance) / pullSoftnessPx);
}

function applyMotion(letter: HTMLElement, spring: SpringState) {
    letter.style.transform = `translate(${spring.x.toFixed(2)}px, ${spring.y.toFixed(2)}px) rotate(${leanDegrees(spring).toFixed(2)}deg)`;
}

/**
 * Makes the name's letters rubbery. With a mouse or a finger, a letter can be
 * grabbed by its shape (the grab cursor and the grab itself only count over
 * the letter's ink, found from a canvas drawing of it, not the empty parts of
 * its box) and pulled: it follows the pointer with a soft resistance, leaning
 * the way it moves, and when let go it springs back home and wobbles to rest
 * (stepSpring), all letters on one animation-frame loop. On touch, a finger
 * that lands on a letter's ink holds the letter instead of scrolling the page
 * (its touchstart is cancelled); one that lands anywhere else scrolls as
 * usual. Motion is written straight to each letter's inline transform, so
 * React never re-renders. Each letter is also a page effect surface, so the
 * winter effect's snow piles up on it and is shaken off when it is flung. Reduced-motion visitors
 * get none of it.
 */
export function useRubberLetters(nameRef: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const name = nameRef.current;
        if (!name) {
            return;
        }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }
        const letters = Array.from(
            name.querySelectorAll<HTMLElement>(rubberLetterSelector)
        );

        const motions = new Map<HTMLElement, LetterMotion>(
            letters.map((letter) => [
                letter,
                {
                    spring: { x: 0, y: 0, velocityX: 0, velocityY: 0 },
                    pointerId: null,
                    grabX: 0,
                    grabY: 0,
                    lastClientX: 0,
                    lastClientY: 0,
                    lastMoveAt: 0,
                },
            ])
        );
        // Page effects (the winter snow) can touch the letters and ride their
        // springs.
        const unregisterEffectSurfaces = registerLetterEffectSurfaces(
            letters,
            (letter) => motions.get(letter)?.spring
        );
        const springing = new Set<HTMLElement>();
        let animationFrame = 0;
        let lastFrameAt = 0;

        // Each letter's ink is drawn once, the first time the pointer is over
        // it, and redrawn after the name resizes or the web font loads.
        const inkMasks = new Map<HTMLElement, InkMask | null>();
        let inkHoveredLetter: HTMLElement | null = null;

        const forgetInkMasks = () => {
            inkMasks.clear();
        };

        const isPointerOnInk = (
            letter: HTMLElement,
            clientX: number,
            clientY: number,
            tolerancePx: number
        ) => {
            // A letter still springing home is moving under the pointer; any
            // touch on it counts, so it can be caught again mid-wobble.
            if (letter.style.transform) {
                return true;
            }
            if (!inkMasks.has(letter)) {
                inkMasks.set(letter, drawInkMask(letter));
            }
            const mask = inkMasks.get(letter);
            if (!mask) {
                return true;
            }
            const rect = letter.getBoundingClientRect();
            return isInkNear(
                mask,
                clientX - rect.left,
                clientY - rect.top,
                tolerancePx
            );
        };

        const setInkHover = (letter: HTMLElement | null) => {
            if (letter === inkHoveredLetter) {
                return;
            }
            inkHoveredLetter?.removeAttribute(inkHoverAttribute);
            letter?.setAttribute(inkHoverAttribute, '');
            inkHoveredLetter = letter;
        };

        const onNamePointerMove = (event: PointerEvent) => {
            const letter =
                (event.target as Element | null)?.closest<HTMLElement>(
                    rubberLetterSelector
                ) ?? null;
            if (
                letter &&
                isPointerOnInk(
                    letter,
                    event.clientX,
                    event.clientY,
                    inkTolerancePx
                )
            ) {
                setInkHover(letter);
                return;
            }
            setInkHover(null);
        };

        const onNamePointerLeave = () => {
            setInkHover(null);
        };

        const resizeObserver = new ResizeObserver(forgetInkMasks);
        resizeObserver.observe(name);
        document.fonts?.addEventListener('loadingdone', forgetInkMasks);

        const runSprings = (now: number) => {
            const elapsed = Math.min(
                maxStepSeconds,
                (now - lastFrameAt) / 1000 || maxStepSeconds
            );
            lastFrameAt = now;
            for (const letter of springing) {
                const motion = motions.get(letter);
                if (!motion) {
                    continue;
                }
                motion.spring = stepSpring(motion.spring, elapsed);
                if (isSpringAtRest(motion.spring)) {
                    motion.spring = { x: 0, y: 0, velocityX: 0, velocityY: 0 };
                    letter.style.removeProperty('transform');
                    springing.delete(letter);
                    continue;
                }
                applyMotion(letter, motion.spring);
            }
            animationFrame = springing.size
                ? requestAnimationFrame(runSprings)
                : 0;
        };

        const startSprings = () => {
            if (animationFrame) {
                return;
            }
            lastFrameAt = performance.now();
            animationFrame = requestAnimationFrame(runSprings);
        };

        const onPointerDown = (event: PointerEvent) => {
            const letter = event.currentTarget as HTMLElement;
            const motion = motions.get(letter);
            if (!motion || event.button !== 0) {
                return;
            }
            // Only the letter's shape can be picked up, matching the cursor.
            const tolerancePx =
                event.pointerType === 'touch'
                    ? touchInkTolerancePx
                    : inkTolerancePx;
            if (
                !isPointerOnInk(
                    letter,
                    event.clientX,
                    event.clientY,
                    tolerancePx
                )
            ) {
                return;
            }
            event.preventDefault();
            letter.setPointerCapture(event.pointerId);
            springing.delete(letter);
            motion.pointerId = event.pointerId;
            motion.grabX = event.clientX - motion.spring.x;
            motion.grabY = event.clientY - motion.spring.y;
            motion.lastClientX = event.clientX;
            motion.lastClientY = event.clientY;
            motion.lastMoveAt = performance.now();
            letter.setAttribute(grabbedAttribute, '');
        };

        const onPointerMove = (event: PointerEvent) => {
            const letter = event.currentTarget as HTMLElement;
            const motion = motions.get(letter);
            if (!motion || motion.pointerId !== event.pointerId) {
                return;
            }
            const now = performance.now();
            const seconds = Math.max(0.001, (now - motion.lastMoveAt) / 1000);
            motion.spring = {
                x: softPull(event.clientX - motion.grabX),
                y: softPull(event.clientY - motion.grabY),
                velocityX: (event.clientX - motion.lastClientX) / seconds,
                velocityY: (event.clientY - motion.lastClientY) / seconds,
            };
            motion.lastClientX = event.clientX;
            motion.lastClientY = event.clientY;
            motion.lastMoveAt = now;
            applyMotion(letter, motion.spring);
        };

        const onRelease = (event: PointerEvent) => {
            const letter = event.currentTarget as HTMLElement;
            const motion = motions.get(letter);
            if (!motion || motion.pointerId !== event.pointerId) {
                return;
            }
            motion.pointerId = null;
            letter.removeAttribute(grabbedAttribute);
            springing.add(letter);
            startSprings();
        };

        // A finger on a letter's ink is a grab, so the page must not scroll
        // under it. Pointer events cannot stop a scroll once it starts (only
        // touch-action can, and that is fixed before the touch is known), so
        // the touchstart is cancelled instead, with the same ink test the
        // pointerdown uses. A touch beside the ink scrolls the page as usual.
        const onTouchStart = (event: TouchEvent) => {
            const letter = event.currentTarget as HTMLElement;
            const touch = event.changedTouches[0];
            if (
                touch &&
                isPointerOnInk(
                    letter,
                    touch.clientX,
                    touch.clientY,
                    touchInkTolerancePx
                )
            ) {
                event.preventDefault();
            }
        };

        name.addEventListener('pointermove', onNamePointerMove);
        name.addEventListener('pointerleave', onNamePointerLeave);
        for (const letter of letters) {
            letter.addEventListener('pointerdown', onPointerDown);
            letter.addEventListener('touchstart', onTouchStart, {
                passive: false,
            });
            letter.addEventListener('pointermove', onPointerMove);
            letter.addEventListener('pointerup', onRelease);
            letter.addEventListener('pointercancel', onRelease);
        }
        return () => {
            unregisterEffectSurfaces();
            name.removeEventListener('pointermove', onNamePointerMove);
            name.removeEventListener('pointerleave', onNamePointerLeave);
            resizeObserver.disconnect();
            document.fonts?.removeEventListener('loadingdone', forgetInkMasks);
            setInkHover(null);
            for (const letter of letters) {
                letter.removeEventListener('pointerdown', onPointerDown);
                letter.removeEventListener('touchstart', onTouchStart);
                letter.removeEventListener('pointermove', onPointerMove);
                letter.removeEventListener('pointerup', onRelease);
                letter.removeEventListener('pointercancel', onRelease);
                letter.style.removeProperty('transform');
                letter.removeAttribute(grabbedAttribute);
            }
            if (animationFrame) {
                cancelAnimationFrame(animationFrame);
            }
        };
    }, [nameRef]);
}
