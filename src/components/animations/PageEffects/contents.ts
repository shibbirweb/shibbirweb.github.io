/**
 * One effect a visitor can have on the page: its name (what the terminal's
 * `effect` command takes), what it does (as `effect` describes it), and the
 * months (0-based, as `Date#getMonth` returns them) it comes on by itself.
 * Its code lives in its own component (see `effectComponents.ts`), downloaded
 * only when it comes on.
 */
export interface PageEffectDefinition {
    name: string;
    description: string;
    months: readonly number[];
}

/**
 * Every page effect, in the order the terminal lists them. To add one, add it
 * here and its component in `effectComponents.ts`.
 */
export const pageEffectList = [
    {
        name: 'winter',
        description: 'snow falls and settles, and a cleaner clears it',
        // December and January.
        months: [11, 0],
    },
] as const satisfies readonly PageEffectDefinition[];

/** What the terminal calls having no effect. */
export const noPageEffect = 'none';

/**
 * How long after the window `load` event an effect starts (and its code is
 * fetched). Matches the hero's deferred animations, so nothing moves while
 * page speed tools are measuring.
 */
export const pageEffectStartDelayMs = 5000;
