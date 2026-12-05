import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCollapseAfterPointerLeave } from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/hooks/useCollapseAfterPointerLeave';

function cardWithDescription() {
    const card = document.createElement('li');
    const description = document.createElement('p');
    card.append(description);
    document.body.append(card);
    return { card, description };
}

function pointer(type: 'pointerleave' | 'pointerenter', pointerType: string) {
    const event = new Event(type);
    Object.defineProperty(event, 'pointerType', { value: pointerType });
    return event;
}

describe('useCollapseAfterPointerLeave', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
        document.body.innerHTML = '';
    });

    it('collapses two seconds after the mouse leaves the card', () => {
        const { card, description } = cardWithDescription();
        const collapse = vi.fn();
        renderHook(() =>
            useCollapseAfterPointerLeave(
                { current: description },
                true,
                collapse
            )
        );

        card.dispatchEvent(pointer('pointerleave', 'mouse'));
        vi.advanceTimersByTime(1999);
        expect(collapse).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);

        expect(collapse).toHaveBeenCalledTimes(1);
    });

    it('cancels the collapse when the mouse comes back in time', () => {
        const { card, description } = cardWithDescription();
        const collapse = vi.fn();
        renderHook(() =>
            useCollapseAfterPointerLeave(
                { current: description },
                true,
                collapse
            )
        );

        card.dispatchEvent(pointer('pointerleave', 'mouse'));
        vi.advanceTimersByTime(1000);
        card.dispatchEvent(pointer('pointerenter', 'mouse'));
        vi.advanceTimersByTime(5000);

        expect(collapse).not.toHaveBeenCalled();
    });

    it('ignores touch, where a tap fires a leave while the visitor still reads', () => {
        const { card, description } = cardWithDescription();
        const collapse = vi.fn();
        renderHook(() =>
            useCollapseAfterPointerLeave(
                { current: description },
                true,
                collapse
            )
        );

        card.dispatchEvent(pointer('pointerleave', 'touch'));
        vi.advanceTimersByTime(5000);

        expect(collapse).not.toHaveBeenCalled();
    });

    it('does not watch the card while the description is closed', () => {
        const { card, description } = cardWithDescription();
        const collapse = vi.fn();
        renderHook(() =>
            useCollapseAfterPointerLeave(
                { current: description },
                false,
                collapse
            )
        );

        card.dispatchEvent(pointer('pointerleave', 'mouse'));
        vi.advanceTimersByTime(5000);

        expect(collapse).not.toHaveBeenCalled();
    });

    it('drops a pending collapse when the description closes another way', () => {
        const { card, description } = cardWithDescription();
        const collapse = vi.fn();
        const { rerender } = renderHook(
            ({ open }) =>
                useCollapseAfterPointerLeave(
                    { current: description },
                    open,
                    collapse
                ),
            { initialProps: { open: true } }
        );

        card.dispatchEvent(pointer('pointerleave', 'mouse'));
        rerender({ open: false });
        vi.advanceTimersByTime(5000);

        expect(collapse).not.toHaveBeenCalled();
    });

    it('honours a custom delay', () => {
        const { card, description } = cardWithDescription();
        const collapse = vi.fn();
        renderHook(() =>
            useCollapseAfterPointerLeave(
                { current: description },
                true,
                collapse,
                500
            )
        );

        card.dispatchEvent(pointer('pointerleave', 'mouse'));
        vi.advanceTimersByTime(500);

        expect(collapse).toHaveBeenCalledTimes(1);
    });
});
