import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useOpenCardRowHeights } from '@/components/pages/home/ProjectsArea/hooks/useOpenCardRowHeights';

type CardSpec = {
    top: number;
    /** Card height with its description clamped. */
    clampedHeight: number;
    /** Card height with its description open; only open cards set it. */
    openHeight?: number;
};

/**
 * Builds a grid <ul> of cards with the geometry a browser would report (jsdom
 * has no layout). An open card holds a toggle with aria-expanded="true" and a
 * description whose clamp class decides the card's height.
 */
function buildGrid(cards: CardSpec[]) {
    const list = document.createElement('ul');
    Object.defineProperty(list, 'offsetParent', {
        configurable: true,
        get: () => document.body,
    });
    const toggles: HTMLButtonElement[] = [];

    cards.forEach((spec, index) => {
        const card = document.createElement('li');
        const description = document.createElement('p');
        description.id = `description-${index}`;
        const toggle = document.createElement('button');
        toggle.setAttribute('aria-controls', description.id);
        toggle.setAttribute('aria-expanded', 'false');
        card.append(description, toggle);
        toggles.push(toggle);

        Object.defineProperty(card, 'offsetTop', { get: () => spec.top });
        Object.defineProperty(card, 'offsetHeight', {
            get: () => {
                const isOpen = toggle.getAttribute('aria-expanded') === 'true';
                const clamped = description.classList.contains('line-clamp-3');
                if (isOpen && !clamped && spec.openHeight) {
                    return spec.openHeight;
                }
                return spec.clampedHeight;
            },
        });
        list.append(card);
    });

    document.body.append(list);
    const cardElements = [...list.children] as HTMLElement[];
    return { list, toggles, cards: cardElements };
}

/** MutationObserver callbacks run as microtasks. */
function flushMutations() {
    return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('useOpenCardRowHeights', () => {
    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('keeps the neighbours of an opened card at the collapsed row height', async () => {
        const { list, toggles, cards } = buildGrid([
            { top: 0, clampedHeight: 300, openHeight: 400 },
            { top: 0, clampedHeight: 280 },
            { top: 0, clampedHeight: 310 },
            { top: 330, clampedHeight: 290 },
        ]);
        renderHook(() => useOpenCardRowHeights({ current: list }));

        toggles[0].setAttribute('aria-expanded', 'true');
        await flushMutations();

        for (const card of cards.slice(0, 3)) {
            expect(card.style.alignSelf).toBe('start');
            expect(card.style.minHeight).toBe('310px');
        }
    });

    it('leaves rows without an opened card to the grid stretch', async () => {
        const { list, toggles, cards } = buildGrid([
            { top: 0, clampedHeight: 300, openHeight: 400 },
            { top: 330, clampedHeight: 290 },
            { top: 330, clampedHeight: 270 },
        ]);
        renderHook(() => useOpenCardRowHeights({ current: list }));

        toggles[0].setAttribute('aria-expanded', 'true');
        await flushMutations();

        expect(cards[1].style.alignSelf).toBe('');
        expect(cards[2].style.minHeight).toBe('');
    });

    it('restores the description clamp after measuring an open card', async () => {
        const { list, toggles, cards } = buildGrid([
            { top: 0, clampedHeight: 300, openHeight: 400 },
            { top: 0, clampedHeight: 280 },
        ]);
        renderHook(() => useOpenCardRowHeights({ current: list }));

        toggles[0].setAttribute('aria-expanded', 'true');
        await flushMutations();

        expect(cards[0].querySelector('p')).not.toHaveClass('line-clamp-3');
        expect(cards[0].style.minHeight).toBe('300px');
    });

    it('hands the row back to the grid once the card closes again', async () => {
        const { list, toggles, cards } = buildGrid([
            { top: 0, clampedHeight: 300, openHeight: 400 },
            { top: 0, clampedHeight: 280 },
        ]);
        renderHook(() => useOpenCardRowHeights({ current: list }));
        toggles[0].setAttribute('aria-expanded', 'true');
        await flushMutations();

        toggles[0].setAttribute('aria-expanded', 'false');
        await flushMutations();

        for (const card of cards) {
            expect(card.style.alignSelf).toBe('');
            expect(card.style.minHeight).toBe('');
        }
    });

    it('does nothing while the grid is hidden behind "Show more"', async () => {
        const { list, toggles, cards } = buildGrid([
            { top: 0, clampedHeight: 300, openHeight: 400 },
            { top: 0, clampedHeight: 280 },
        ]);
        Object.defineProperty(list, 'offsetParent', { get: () => null });
        renderHook(() => useOpenCardRowHeights({ current: list }));

        toggles[0].setAttribute('aria-expanded', 'true');
        await flushMutations();

        expect(cards[1].style.minHeight).toBe('');
    });

    it('stops watching once unmounted', async () => {
        const { list, toggles, cards } = buildGrid([
            { top: 0, clampedHeight: 300, openHeight: 400 },
            { top: 0, clampedHeight: 280 },
        ]);
        const { unmount } = renderHook(() =>
            useOpenCardRowHeights({ current: list })
        );
        unmount();

        toggles[0].setAttribute('aria-expanded', 'true');
        await flushMutations();

        expect(cards[1].style.minHeight).toBe('');
    });
});
