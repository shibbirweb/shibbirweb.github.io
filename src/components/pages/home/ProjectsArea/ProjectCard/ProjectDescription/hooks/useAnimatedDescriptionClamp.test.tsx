import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAnimatedDescriptionClamp } from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/hooks/useAnimatedDescriptionClamp';
import { useRef } from 'react';

type FakeAnimation = {
    keyframes: Keyframe[];
    options: KeyframeAnimationOptions;
    onfinish: (() => void) | null;
    oncancel: (() => void) | null;
    cancel: ReturnType<typeof vi.fn>;
};

type Clamp = ReturnType<typeof useAnimatedDescriptionClamp>;

/** Renders the hook on a real paragraph whose clamp class follows `open`. */
function Harness({ onRender }: { onRender: (clamp: Clamp) => void }) {
    const descriptionRef = useRef<HTMLParagraphElement>(null);
    const clamp = useAnimatedDescriptionClamp(descriptionRef);
    onRender(clamp);
    return (
        <p
            ref={descriptionRef}
            className={clamp.open ? '' : 'line-clamp-3'}
        >
            Description
        </p>
    );
}

function renderClamp() {
    const latest: { current: Clamp | null } = { current: null };
    render(<Harness onRender={(clamp) => (latest.current = clamp)} />);
    return () => latest.current as Clamp;
}

let animations: FakeAnimation[] = [];

/** jsdom has no layout or Web Animations: heights follow the clamp class
 *  (69px clamped, 140px in full) and animate() is recorded, not run. */
function stubLayoutAndAnimations() {
    animations = [];
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
        function (this: HTMLElement) {
            return this.classList.contains('line-clamp-3') ? 69 : 140;
        }
    );
    HTMLElement.prototype.animate = function (
        keyframes: Keyframe[],
        options: KeyframeAnimationOptions
    ) {
        const animation: FakeAnimation = {
            keyframes,
            options,
            onfinish: null,
            oncancel: null,
            cancel: vi.fn(),
        };
        animations.push(animation);
        return animation as unknown as Animation;
    } as unknown as HTMLElement['animate'];
}

function heightsOf(animation: FakeAnimation) {
    return animation.keyframes.map((frame) => frame.height);
}

function prefersReducedMotion() {
    vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
            ({
                matches: query === '(prefers-reduced-motion: reduce)',
                media: query,
                addEventListener: () => {},
                removeEventListener: () => {},
            }) as unknown as MediaQueryList
    );
}

describe('useAnimatedDescriptionClamp', () => {
    beforeEach(() => {
        stubLayoutAndAnimations();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
    });

    it('starts closed', () => {
        const clamp = renderClamp();

        expect(clamp().open).toBe(false);
    });

    it('opens at once and glides from the clamped to the full height', () => {
        const clamp = renderClamp();

        act(() => clamp().toggle());

        expect(clamp().open).toBe(true);
        expect(animations).toHaveLength(1);
        expect(heightsOf(animations[0])).toEqual(['69px', '140px']);
    });

    it('stays open while it glides shut, then restores the clamp', () => {
        const clamp = renderClamp();
        act(() => clamp().toggle());
        act(() => animations[0].onfinish?.());

        act(() => clamp().collapse());

        expect(clamp().open).toBe(true);
        expect(heightsOf(animations[1])).toEqual(['140px', '69px']);
        expect(animations[1].options.fill).toBe('forwards');

        act(() => animations[1].onfinish?.());

        expect(clamp().open).toBe(false);
        expect(animations[1].cancel).toHaveBeenCalled();
    });

    it('ignores toggles while an animation is still running', () => {
        const clamp = renderClamp();

        act(() => clamp().toggle());
        act(() => clamp().toggle());

        expect(clamp().open).toBe(true);
        expect(animations).toHaveLength(1);
    });

    it('does nothing when asked to collapse while already closed', () => {
        const clamp = renderClamp();

        act(() => clamp().collapse());

        expect(clamp().open).toBe(false);
        expect(animations).toHaveLength(0);
    });

    it('switches instantly for visitors who prefer reduced motion', () => {
        prefersReducedMotion();
        const clamp = renderClamp();

        act(() => clamp().toggle());
        expect(clamp().open).toBe(true);
        act(() => clamp().toggle());

        expect(clamp().open).toBe(false);
        expect(animations).toHaveLength(0);
    });

    it('switches instantly where the Web Animations API is missing', () => {
        delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
        const clamp = renderClamp();

        act(() => clamp().toggle());
        expect(clamp().open).toBe(true);
        act(() => clamp().collapse());

        expect(clamp().open).toBe(false);
    });
});
