import { collapsedDescriptionClassName } from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/descriptionClamp';
import { useCallback, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';

const heightAnimationOptions: KeyframeAnimationOptions = {
    duration: 450,
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
};

/**
 * Whether the height change should glide: not when the visitor asks for
 * reduced motion, nor where the Web Animations API is missing.
 */
function shouldAnimate(description: HTMLElement) {
    if (typeof description.animate !== 'function') {
        return false;
    }
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** The description's height with its three-line clamp applied. */
function measureClampedHeight(description: HTMLElement) {
    const alreadyClamped = description.classList.contains(
        collapsedDescriptionClassName
    );
    description.classList.add(collapsedDescriptionClassName);
    const clampedHeight = description.offsetHeight;
    if (!alreadyClamped) {
        description.classList.remove(collapsedDescriptionClassName);
    }
    return clampedHeight;
}

/**
 * Open/close state for a clamped project description that glides between its
 * three-line and full height instead of jumping. Opening drops the clamp and
 * grows the box from the clamped height; closing shrinks it first and only
 * then restores the clamp (synchronously, so the ellipsis lands on the same
 * frame the animation ends). Visitors who prefer reduced motion get the
 * instant switch. Toggles while an animation runs are ignored.
 */
export function useAnimatedDescriptionClamp(
    descriptionRef: RefObject<HTMLElement | null>
) {
    const [open, setOpen] = useState(false);
    const openRef = useRef(false);
    const animatingRef = useRef(false);

    const applyOpen = useCallback((nextOpen: boolean) => {
        openRef.current = nextOpen;
        flushSync(() => setOpen(nextOpen));
    }, []);

    const expand = useCallback(() => {
        const description = descriptionRef.current;
        if (openRef.current || animatingRef.current) {
            return;
        }
        if (!description || !shouldAnimate(description)) {
            applyOpen(true);
            return;
        }

        const clampedHeight = description.offsetHeight;
        applyOpen(true);
        const fullHeight = description.offsetHeight;
        animatingRef.current = true;
        const animation = description.animate(
            [
                { height: `${clampedHeight}px`, overflow: 'hidden' },
                { height: `${fullHeight}px`, overflow: 'hidden' },
            ],
            heightAnimationOptions
        );
        animation.onfinish = () => {
            animatingRef.current = false;
        };
        animation.oncancel = animation.onfinish;
    }, [descriptionRef, applyOpen]);

    const collapse = useCallback(() => {
        const description = descriptionRef.current;
        if (!openRef.current || animatingRef.current) {
            return;
        }
        if (!description || !shouldAnimate(description)) {
            applyOpen(false);
            return;
        }

        const fullHeight = description.offsetHeight;
        const clampedHeight = measureClampedHeight(description);
        animatingRef.current = true;
        const animation = description.animate(
            [
                { height: `${fullHeight}px`, overflow: 'hidden' },
                { height: `${clampedHeight}px`, overflow: 'hidden' },
            ],
            { ...heightAnimationOptions, fill: 'forwards' }
        );
        animation.onfinish = () => {
            applyOpen(false);
            animation.cancel();
            animatingRef.current = false;
        };
    }, [descriptionRef, applyOpen]);

    const toggle = useCallback(() => {
        if (openRef.current) {
            collapse();
            return;
        }
        expand();
    }, [collapse, expand]);

    return { open, toggle, collapse };
}
