import { collapsedDescriptionClassName } from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/descriptionClamp';
import { useEffect, type RefObject } from 'react';

const openToggleSelector = '[aria-expanded="true"][aria-controls]';

function findOpenDescription(card: HTMLElement) {
    const openToggle = card.querySelector(openToggleSelector);
    const descriptionId = openToggle?.getAttribute('aria-controls');
    if (!descriptionId) {
        return null;
    }
    return document.getElementById(descriptionId);
}

/**
 * How tall a card would be with its description clamped again. An open card's
 * description is re-clamped for one synchronous measurement and restored
 * before the browser paints, so nothing flickers.
 */
function measureCollapsedHeight(card: HTMLElement) {
    const openDescription = findOpenDescription(card);
    if (!openDescription) {
        return card.offsetHeight;
    }
    openDescription.classList.add(collapsedDescriptionClassName);
    const collapsedHeight = card.offsetHeight;
    openDescription.classList.remove(collapsedDescriptionClassName);
    return collapsedHeight;
}

function groupCardsIntoRows(cards: HTMLElement[]) {
    const rowsByTop = new Map<number, HTMLElement[]>();
    for (const card of cards) {
        const row = rowsByTop.get(card.offsetTop) ?? [];
        row.push(card);
        rowsByTop.set(card.offsetTop, row);
    }
    return [...rowsByTop.values()];
}

function clearRowHeights(cards: HTMLElement[]) {
    for (const card of cards) {
        card.style.alignSelf = '';
        card.style.minHeight = '';
    }
}

/**
 * Lays out every row that holds an opened card: each card in it stops
 * stretching and keeps the height the row had with every description
 * clamped, so only the opened card grows taller. Rows without an opened card
 * keep the grid's normal equal-height stretch.
 */
function layoutOpenCardRows(list: HTMLElement) {
    const cards = [...list.children] as HTMLElement[];
    clearRowHeights(cards);
    if (list.offsetParent === null) {
        return;
    }

    for (const row of groupCardsIntoRows(cards)) {
        const rowHasOpenCard = row.some((card) => findOpenDescription(card));
        if (!rowHasOpenCard) {
            continue;
        }
        for (const card of row) {
            card.style.alignSelf = 'start';
        }
        const collapsedRowHeight = Math.max(...row.map(measureCollapsedHeight));
        for (const card of row) {
            card.style.minHeight = `${collapsedRowHeight}px`;
        }
    }
}

/**
 * Keeps the neighbours of an opened project card at their collapsed row
 * height instead of letting the grid stretch them to the opened card. Re-runs
 * whenever a description toggle flips and whenever the grid width changes
 * (a new column count reshuffles the rows, and a grid revealed by "Show more"
 * goes from zero width to its real one).
 */
export function useOpenCardRowHeights(listRef: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const list = listRef.current;
        if (!list) {
            return;
        }

        const toggleObserver = new MutationObserver(() => {
            layoutOpenCardRows(list);
        });
        toggleObserver.observe(list, {
            subtree: true,
            attributes: true,
            attributeFilter: ['aria-expanded'],
        });

        let lastWidth = list.clientWidth;
        const resizeObserver = new ResizeObserver(() => {
            if (list.clientWidth === lastWidth) {
                return;
            }
            lastWidth = list.clientWidth;
            layoutOpenCardRows(list);
        });
        resizeObserver.observe(list);

        return () => {
            toggleObserver.disconnect();
            resizeObserver.disconnect();
        };
    }, [listRef]);
}
