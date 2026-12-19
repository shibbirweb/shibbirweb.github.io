// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type {
    EffectSurface,
    EffectSurfacePose,
    SurfaceShape,
} from '@/components/animations/PageEffects/effectSurfaces';
import { maximumPileDepthRatio } from '@/components/animations/Snowfall/contents';
import {
    createTrackedSurface,
    updateTrackedSurface,
} from '@/components/animations/Snowfall/trackedSurface';

const FRAME_SECONDS = 1 / 60;
const VIEWPORT = { left: 0, top: 0, right: 1280, bottom: 800 };
const AT_REST: EffectSurfacePose = {
    offsetX: 0,
    offsetY: 0,
    rotationDegrees: 0,
};

/** A 4 x 3 shape with ink in its bottom row only. */
const bottomRowShape: SurfaceShape = {
    width: 4,
    height: 3,
    solid: new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1]),
};

/**
 * A letter element of the given size whose box sits at (`left`, `top`) in the
 * viewport, with its transform origin at its centre.
 */
function letterElement(
    width: number,
    height: number,
    left: number,
    top: number
): HTMLElement {
    const element = document.createElement('span');
    element.style.transformOrigin = `${width / 2}px ${height / 2}px`;
    Object.defineProperty(element, 'offsetWidth', {
        configurable: true,
        value: width,
    });
    Object.defineProperty(element, 'offsetHeight', {
        configurable: true,
        value: height,
    });
    element.getBoundingClientRect = () =>
        ({
            left,
            top,
            right: left + width,
            bottom: top + height,
            width,
            height,
            x: left,
            y: top,
        }) as DOMRect;
    return element;
}

/** A surface whose pose is whatever `pose.current` holds. */
function surfaceFor(
    element: HTMLElement,
    pose: { current: EffectSurfacePose },
    readShape: () => SurfaceShape | null = () => bottomRowShape
): EffectSurface {
    return { element, readPose: () => pose.current, readShape };
}

describe('createTrackedSurface', () => {
    it('starts unmeasured, unseen and still', () => {
        const element = letterElement(40, 60, 0, 0);
        const tracked = createTrackedSurface(
            3,
            surfaceFor(element, { current: AT_REST })
        );

        expect(tracked.id).toBe(3);
        expect(tracked.shape).toBeNull();
        expect(tracked.pile).toBeNull();
        expect(tracked.ledgeGrains).toEqual([]);
        expect(tracked.hasRestPosition).toBe(false);
        expect(tracked.isVisible).toBe(false);
        expect(tracked.velocityX).toBe(0);
        expect(tracked.shake).toBe(0);
    });
});

describe('updateTrackedSurface', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('measures a letter at rest: where it is, its shape and an empty pile', () => {
        vi.spyOn(window, 'scrollY', 'get').mockReturnValue(500);
        const element = letterElement(40, 60, 100, 200);
        const tracked = createTrackedSurface(
            1,
            surfaceFor(element, { current: AT_REST })
        );

        updateTrackedSurface(tracked, FRAME_SECONDS, VIEWPORT);

        expect(tracked.restLeft).toBe(100);
        expect(tracked.restTop).toBe(700);
        expect(tracked.hasRestPosition).toBe(true);
        expect(tracked.frame).toMatchObject({
            left: 100,
            top: 200,
            width: 40,
            height: 60,
            originX: 20,
            originY: 30,
            offsetX: 0,
            offsetY: 0,
            rotationRadians: 0,
        });
        expect(tracked.shape).toBe(bottomRowShape);
        expect([...tracked.pile!.surface]).toEqual([2, 2, 2, 2]);
        expect([...tracked.pile!.depth]).toEqual([0, 0, 0, 0]);
        expect(tracked.pile!.maximumDepth).toBeCloseTo(
            60 * maximumPileDepthRatio
        );
        expect(tracked.isVisible).toBe(true);
    });

    it('remembers where it rests while the letter is pulled away', () => {
        const pose = { current: AT_REST };
        const element = letterElement(40, 60, 100, 200);
        const tracked = createTrackedSurface(1, surfaceFor(element, pose));
        updateTrackedSurface(tracked, FRAME_SECONDS, VIEWPORT);

        // Dragged 30px right and tilted: its box on screen moves too, but its
        // rest position must not follow.
        pose.current = { offsetX: 30, offsetY: -10, rotationDegrees: 90 };
        element.getBoundingClientRect = () =>
            ({ left: 130, top: 190, width: 60, height: 40 }) as DOMRect;
        updateTrackedSurface(tracked, FRAME_SECONDS, VIEWPORT);

        expect(tracked.restLeft).toBe(100);
        expect(tracked.restTop).toBe(200);
        expect(tracked.frame.offsetX).toBe(30);
        expect(tracked.frame.offsetY).toBe(-10);
        expect(tracked.frame.rotationRadians).toBeCloseTo(Math.PI / 2);
        expect(tracked.rotationDegrees).toBe(90);
    });

    it('follows how fast the letter moves, and feels a sudden shake', () => {
        const pose = { current: AT_REST };
        const tracked = createTrackedSurface(
            1,
            surfaceFor(letterElement(40, 60, 100, 200), pose)
        );
        updateTrackedSurface(tracked, FRAME_SECONDS, VIEWPORT);

        pose.current = { offsetX: 6, offsetY: 0, rotationDegrees: 0 };
        updateTrackedSurface(tracked, FRAME_SECONDS, VIEWPORT);

        expect(tracked.velocityX).toBeGreaterThan(0);
        expect(tracked.velocityY).toBe(0);
        expect(tracked.shake).toBeGreaterThan(0);

        // Held still, the shake dies away.
        const shakeWhenMoved = tracked.shake;
        for (let frame = 0; frame < 60; frame++) {
            updateTrackedSurface(tracked, FRAME_SECONDS, VIEWPORT);
        }
        expect(tracked.shake).toBeLessThan(shakeWhenMoved / 10);
    });

    it('reads its shape again only when its box changes size', () => {
        const readShape = vi.fn(() => bottomRowShape);
        const element = letterElement(40, 60, 100, 200);
        const tracked = createTrackedSurface(
            1,
            surfaceFor(element, { current: AT_REST }, readShape)
        );

        updateTrackedSurface(tracked, FRAME_SECONDS, VIEWPORT);
        tracked.pile!.depth[0] = 3;
        updateTrackedSurface(tracked, FRAME_SECONDS, VIEWPORT);
        expect(readShape).toHaveBeenCalledTimes(1);
        expect(tracked.pile!.depth[0]).toBe(3);

        Object.defineProperty(element, 'offsetWidth', {
            configurable: true,
            value: 44,
        });
        updateTrackedSurface(tracked, FRAME_SECONDS, VIEWPORT);
        expect(readShape).toHaveBeenCalledTimes(2);
        expect(tracked.pile!.depth[0]).toBe(0);
    });

    it('has no pile while its shape cannot be read', () => {
        const tracked = createTrackedSurface(
            1,
            surfaceFor(
                letterElement(40, 60, 100, 200),
                { current: AT_REST },
                () => null
            )
        );

        updateTrackedSurface(tracked, FRAME_SECONDS, VIEWPORT);

        expect(tracked.shape).toBeNull();
        expect(tracked.pile).toBeNull();
    });

    it('is not visible off screen, or before it has a size', () => {
        const offScreen = createTrackedSurface(
            1,
            surfaceFor(letterElement(40, 60, 100, 2000), { current: AT_REST })
        );
        updateTrackedSurface(offScreen, FRAME_SECONDS, VIEWPORT);
        expect(offScreen.isVisible).toBe(false);

        const unsized = createTrackedSurface(
            2,
            surfaceFor(letterElement(0, 0, 100, 200), { current: AT_REST })
        );
        unsized.isVisible = true;
        updateTrackedSurface(unsized, FRAME_SECONDS, VIEWPORT);
        expect(unsized.isVisible).toBe(false);
        expect(unsized.shape).toBeNull();
    });
});
