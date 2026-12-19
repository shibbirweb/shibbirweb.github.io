import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pageEffectStartDelayMs } from '@/components/animations/PageEffects/contents';

// The real winter effect is a lazily loaded canvas loop; a marker stands in for
// it, so these tests are about when the host shows an effect, not the snow.
vi.mock('@/components/animations/PageEffects/effectComponents', () => ({
    effectComponents: {
        winter: () => <div data-testid="winter-effect" />,
    },
}));

/** Mid-month in the winter months, when the snow comes on by itself. */
const WINTER_MONTHS: [string, Date][] = [
    ['December', new Date(2026, 11, 15, 12)],
    ['January', new Date(2027, 0, 15, 12)],
];

/** Mid-month in every other month, when no effect comes on by itself. */
const OTHER_MONTHS: [string, Date][] = [
    ['February', new Date(2026, 1, 15, 12)],
    ['March', new Date(2026, 2, 15, 12)],
    ['April', new Date(2026, 3, 15, 12)],
    ['May', new Date(2026, 4, 15, 12)],
    ['June', new Date(2026, 5, 15, 12)],
    ['July', new Date(2026, 6, 15, 12)],
    ['August', new Date(2026, 7, 15, 12)],
    ['September', new Date(2026, 8, 15, 12)],
    ['October', new Date(2026, 9, 15, 12)],
    ['November', new Date(2026, 10, 15, 12)],
];

function mockReducedMotion(isReduced: boolean) {
    vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
            ({
                matches: isReduced,
                media: query,
                addEventListener: () => {},
                removeEventListener: () => {},
            }) as unknown as MediaQueryList
    );
}

// The terminal's choice lives in module state for the rest of a visit, so each
// test loads fresh copies of the host and the module it reads, as a fresh page
// load would.
async function renderFreshPage() {
    vi.resetModules();
    const { default: PageEffects } = await import(
        '@/components/animations/PageEffects'
    );
    const { choosePageEffect } = await import(
        '@/components/animations/PageEffects/pageEffect'
    );
    render(<PageEffects />);
    return { choosePageEffect };
}

function settlePage() {
    act(() => {
        vi.advanceTimersByTime(pageEffectStartDelayMs);
    });
}

function winterEffect() {
    return screen.queryByTestId('winter-effect');
}

describe('PageEffects', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.spyOn(document, 'readyState', 'get').mockReturnValue('complete');
        mockReducedMotion(false);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it('waits for the page to settle before bringing winter', async () => {
        vi.setSystemTime(new Date(2026, 11, 15, 12));
        await renderFreshPage();

        expect(winterEffect()).toBeNull();
        act(() => {
            vi.advanceTimersByTime(pageEffectStartDelayMs - 1);
        });
        expect(winterEffect()).toBeNull();

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(winterEffect()).toBeInTheDocument();
    });

    it.each(WINTER_MONTHS)('brings winter in %s', async (_name, today) => {
        vi.setSystemTime(today);
        await renderFreshPage();

        settlePage();

        expect(winterEffect()).toBeInTheDocument();
    });

    it.each(OTHER_MONTHS)('shows no effect in %s', async (_name, today) => {
        vi.setSystemTime(today);
        await renderFreshPage();

        settlePage();

        expect(winterEffect()).toBeNull();
    });

    it('lets the terminal bring winter in any month', async () => {
        vi.setSystemTime(new Date(2026, 6, 4, 12));
        const { choosePageEffect } = await renderFreshPage();
        settlePage();

        act(() => choosePageEffect('winter'));

        expect(winterEffect()).toBeInTheDocument();
    });

    it('lets the terminal clear winter away in December', async () => {
        vi.setSystemTime(new Date(2026, 11, 19, 12));
        const { choosePageEffect } = await renderFreshPage();
        settlePage();
        expect(winterEffect()).toBeInTheDocument();

        act(() => choosePageEffect('none'));

        expect(winterEffect()).toBeNull();
    });

    it('shows no effect when the device asks for reduced motion, even when chosen', async () => {
        mockReducedMotion(true);
        vi.setSystemTime(new Date(2026, 11, 19, 12));
        const { choosePageEffect } = await renderFreshPage();
        settlePage();
        expect(winterEffect()).toBeNull();

        act(() => choosePageEffect('winter'));

        expect(winterEffect()).toBeNull();
    });
});
