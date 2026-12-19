// The visitor's page effect. By default it follows the calendar: an effect in
// its months (see `pageEffectList`), none the rest of the year. The terminal's
// `effect` command can switch it for the rest of the visit (it holds while
// moving between pages), but the choice is not saved: a refresh goes back to
// the calendar.

import {
    noPageEffect,
    pageEffectList,
} from '@/components/animations/PageEffects/contents';

/** The name of a page effect (see `pageEffectList`). */
export type PageEffectName = (typeof pageEffectList)[number]['name'];

/** What a visitor can choose: an effect, or none. */
export type PageEffectChoice = PageEffectName | typeof noPageEffect;

/** Every choice, in the order the terminal lists them: the effects, then none. */
export const pageEffectChoices: readonly PageEffectChoice[] = [
    ...pageEffectList.map((effect) => effect.name),
    noPageEffect,
];

// Fired on window when the choice changes, so the page re-reads it at once.
const PAGE_EFFECT_CHANGE_EVENT = 'pageeffectchange';

/** The choice made in the terminal this visit, or null when none was made. */
let chosenPageEffect: PageEffectChoice | null = null;

export function isPageEffectChoice(value: unknown): value is PageEffectChoice {
    return pageEffectChoices.some((choice) => choice === value);
}

/** The choice made in the terminal this visit, or null when none was made. */
export function getChosenPageEffect(): PageEffectChoice | null {
    return chosenPageEffect;
}

/**
 * Switches the page effect for the rest of this visit (not saved: a refresh
 * goes back to the calendar) and tells the page about it.
 */
export function choosePageEffect(choice: PageEffectChoice): void {
    chosenPageEffect = choice;
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(PAGE_EFFECT_CHANGE_EVENT));
    }
}

/** The effect whose months `date` falls in, or none. */
export function seasonalPageEffect(date: Date): PageEffectChoice {
    const month = date.getMonth();
    const inSeason = pageEffectList.find((effect) =>
        (effect.months as readonly number[]).includes(month)
    );
    return inSeason ? inSeason.name : noPageEffect;
}

/**
 * The effect showing on `date`: the one chosen this visit if there is one,
 * otherwise the effect in season (or none).
 */
export function activePageEffect(
    chosen: PageEffectChoice | null,
    date: Date
): PageEffectChoice {
    return chosen ?? seasonalPageEffect(date);
}

/** The effect showing now, on the visitor's own clock. */
export function getActivePageEffect(): PageEffectChoice {
    return activePageEffect(getChosenPageEffect(), new Date());
}

/** Subscribes to a change of the choice. Returns an unsubscribe function. */
export function subscribeToPageEffect(listener: () => void): () => void {
    if (typeof window === 'undefined') {
        return () => {};
    }
    window.addEventListener(PAGE_EFFECT_CHANGE_EVENT, listener);
    return () => {
        window.removeEventListener(PAGE_EFFECT_CHANGE_EVENT, listener);
    };
}
