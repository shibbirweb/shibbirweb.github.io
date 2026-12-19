import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The terminal's choice lives in module state for the rest of a visit, so each
// test loads a fresh copy of the module, as a fresh page load would.
async function loadPageEffect() {
    vi.resetModules();
    return import('@/components/animations/PageEffects/pageEffect');
}

/** A date in the given month (0-based, as Date#getMonth counts them). */
function dateInMonth(month: number): Date {
    return new Date(2026, month, 15, 12);
}

describe('pageEffect', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('lists every effect, then none, as the choices', async () => {
        const { pageEffectChoices } = await loadPageEffect();

        expect(pageEffectChoices).toEqual(['winter', 'none']);
    });

    it('recognises only the listed choices', async () => {
        const { isPageEffectChoice } = await loadPageEffect();

        expect(isPageEffectChoice('winter')).toBe(true);
        expect(isPageEffectChoice('none')).toBe(true);
        expect(isPageEffectChoice('Winter')).toBe(false);
        expect(isPageEffectChoice('summer')).toBe(false);
        expect(isPageEffectChoice(undefined)).toBe(false);
    });

    it('brings winter in December and January only', async () => {
        const { seasonalPageEffect } = await loadPageEffect();

        const effectByMonth = Array.from({ length: 12 }, (_, month) =>
            seasonalPageEffect(dateInMonth(month))
        );

        expect(effectByMonth).toEqual([
            'winter',
            'none',
            'none',
            'none',
            'none',
            'none',
            'none',
            'none',
            'none',
            'none',
            'none',
            'winter',
        ]);
    });

    it('goes by the visitor-local month at the turn of the year', async () => {
        const { seasonalPageEffect } = await loadPageEffect();

        expect(seasonalPageEffect(new Date(2026, 10, 30, 23, 59))).toBe('none');
        expect(seasonalPageEffect(new Date(2026, 11, 1, 0, 0))).toBe('winter');
        expect(seasonalPageEffect(new Date(2027, 0, 31, 23, 59))).toBe(
            'winter'
        );
        expect(seasonalPageEffect(new Date(2027, 1, 1, 0, 0))).toBe('none');
    });

    it('lets a choice win over the season, either way', async () => {
        const { activePageEffect } = await loadPageEffect();

        expect(activePageEffect(null, dateInMonth(11))).toBe('winter');
        expect(activePageEffect(null, dateInMonth(6))).toBe('none');
        expect(activePageEffect('winter', dateInMonth(6))).toBe('winter');
        expect(activePageEffect('none', dateInMonth(11))).toBe('none');
    });

    describe('the choice made this visit', () => {
        beforeEach(() => {
            vi.useFakeTimers({ toFake: ['Date'] });
        });

        it('starts with no choice, so the season decides', async () => {
            vi.setSystemTime(dateInMonth(0));
            const { getActivePageEffect, getChosenPageEffect } =
                await loadPageEffect();

            expect(getChosenPageEffect()).toBeNull();
            expect(getActivePageEffect()).toBe('winter');
        });

        it('holds a choice for the rest of the visit', async () => {
            vi.setSystemTime(dateInMonth(6));
            const {
                choosePageEffect,
                getActivePageEffect,
                getChosenPageEffect,
            } = await loadPageEffect();

            choosePageEffect('winter');

            expect(getChosenPageEffect()).toBe('winter');
            expect(getActivePageEffect()).toBe('winter');
        });

        it('forgets the choice on a fresh page load', async () => {
            vi.setSystemTime(dateInMonth(11));
            const firstVisit = await loadPageEffect();
            firstVisit.choosePageEffect('none');
            expect(firstVisit.getActivePageEffect()).toBe('none');

            const afterRefresh = await loadPageEffect();

            expect(afterRefresh.getChosenPageEffect()).toBeNull();
            expect(afterRefresh.getActivePageEffect()).toBe('winter');
        });
    });

    it('subscribes to nothing where there is no window (server render)', async () => {
        const { subscribeToPageEffect } = await loadPageEffect();
        const listener = vi.fn();

        const unsubscribe = subscribeToPageEffect(listener);

        expect(() => unsubscribe()).not.toThrow();
        expect(listener).not.toHaveBeenCalled();
    });
});
