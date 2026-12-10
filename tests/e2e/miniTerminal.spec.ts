import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test, waitForHydration } from '@tests/e2e/fixtures';

// Text only the terminal window's lazy chunk contains (zsh's reply to an
// unknown command), used to tell whether that chunk has been downloaded.
const WINDOW_CODE_MARKER = 'zsh: command not found';

function launcher(page: Page) {
    return page.locator('button[aria-haspopup="dialog"]');
}

function terminal(page: Page) {
    return page.getByRole('dialog', { name: 'Terminal' });
}

function prompt(page: Page) {
    return page.getByRole('textbox', { name: 'Command' });
}

async function openTerminal(page: Page) {
    await page.getByRole('button', { name: 'Open terminal' }).click();
    await expect(terminal(page)).toHaveAttribute('data-state', 'open');
    await expect(prompt(page)).toBeFocused();
}

async function run(page: Page, commandLine: string) {
    await prompt(page).fill(commandLine);
    await prompt(page).press('Enter');
}

/** Every drawn table line fits on one line, and nothing scrolls sideways. */
async function expectTablesToFit(page: Page) {
    const layout = await page.evaluate(() => {
        const log = document.querySelector('[role="log"]')!;
        const scrollback = log.parentElement!;
        const wrappedTableLines = [...log.querySelectorAll('p')].filter(
            (line) =>
                /^[┌│├└]/.test(line.textContent ?? '') &&
                line.getBoundingClientRect().height >
                    parseFloat(getComputedStyle(line).lineHeight) * 1.5
        ).length;
        return {
            wrappedTableLines,
            sidewaysOverflow: scrollback.scrollWidth - scrollback.clientWidth,
        };
    });
    expect(layout).toEqual({ wrappedTableLines: 0, sidewaysOverflow: 0 });
}

test.describe('mini terminal', () => {
    test.beforeEach(async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
    });

    test('ships only the tab, and fetches the window on the first click', async ({
        page,
    }) => {
        const windowCodeResponses: string[] = [];
        page.on('response', async (response) => {
            if (response.request().resourceType() !== 'script') {
                return;
            }
            const body = await response.text().catch(() => '');
            if (body.includes(WINDOW_CODE_MARKER)) {
                windowCodeResponses.push(response.url());
            }
        });
        await page.goto('/');
        await waitForHydration(page);
        await launcher(page).hover();

        expect(windowCodeResponses).toEqual([]);
        await expect(terminal(page)).toHaveCount(0);

        await openTerminal(page);
        await expect.poll(() => windowCodeResponses.length).toBeGreaterThan(0);
    });

    test('runs typed and clicked commands', async ({ page }) => {
        await page.goto('/');
        await waitForHydration(page);
        await openTerminal(page);

        await run(page, 'whoami');
        await expect(page.getByRole('log')).toContainText(
            'guest@shibbir ~ % whoami'
        );

        await page
            .getByRole('log')
            .getByRole('button', { name: 'about' })
            .first()
            .click();
        await expect(page.getByRole('log')).toContainText('Bachelor');

        await run(page, 'nope');
        await expect(page.getByRole('log')).toContainText(
            'zsh: command not found: nope'
        );
    });

    test('prints help as a table that fits the window', async ({ page }) => {
        await page.goto('/');
        await waitForHydration(page);
        await openTerminal(page);

        await run(page, 'help');
        await run(page, 'skills');

        await expect(page.getByRole('log')).toContainText('COMMAND');
        await expectTablesToFit(page);
    });

    test('opens pages and sections with goto', async ({ page }) => {
        await page.goto('/');
        await waitForHydration(page);
        await openTerminal(page);

        await run(page, 'goto uses');

        await expect(page).toHaveURL(/\/uses$/);
        await expect(terminal(page)).toHaveAttribute('data-state', 'open');
    });

    test('searches articles by keyword', async ({ page }) => {
        await page.goto('/');
        await waitForHydration(page);
        await openTerminal(page);

        await run(page, 'articles git');

        await expect(page).toHaveURL(/\/articles\/search\?q=git$/);
    });

    test('switches the theme', async ({ page }) => {
        await page.emulateMedia({ colorScheme: 'light' });
        await page.goto('/');
        await waitForHydration(page);
        await openTerminal(page);

        await run(page, 'theme dark');

        await expect
            .poll(() =>
                page.evaluate(() => document.documentElement.dataset.theme)
            )
            .toBe('dark');
    });

    test('keeps the session when minimized, and starts fresh after a close', async ({
        page,
    }) => {
        await page.goto('/');
        await waitForHydration(page);
        await openTerminal(page);
        await run(page, 'about');

        await page.getByRole('button', { name: 'Minimize terminal' }).click();
        await expect(terminal(page)).toHaveAttribute('data-state', 'folded');
        await page.getByRole('button', { name: 'Restore terminal' }).click();
        await expect(page.getByRole('log')).toContainText('Bachelor');

        await page.getByRole('button', { name: 'Close terminal' }).click();
        await openTerminal(page);
        await expect(page.getByRole('log')).not.toContainText('Bachelor');
    });

    test('minimizes on Escape and toggles with Ctrl+`', async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, 'keyboard shortcuts');
        await page.goto('/');
        await waitForHydration(page);

        await page.keyboard.press('Backquote');
        await expect(terminal(page)).toHaveCount(0);

        await page.keyboard.press('Control+Backquote');
        await expect(terminal(page)).toHaveAttribute('data-state', 'open');
        await expect(prompt(page)).toBeFocused();

        await page.keyboard.press('Escape');
        await expect(terminal(page)).toHaveAttribute('data-state', 'folded');
        await expect(
            page.getByRole('button', { name: 'Restore terminal' })
        ).toBeFocused();

        await page.keyboard.press('Control+Backquote');
        await expect(terminal(page)).toHaveAttribute('data-state', 'open');
    });

    test('re-fits its output after maximize and restore', async ({ page }) => {
        await page.goto('/');
        await waitForHydration(page);
        await openTerminal(page);
        await page.getByRole('button', { name: 'Maximize terminal' }).click();
        await run(page, 'projects');

        await page
            .getByRole('button', { name: 'Restore terminal size' })
            .click();

        await expectTablesToFit(page);
    });

    test('starts closed again after a reload', async ({ page }) => {
        await page.goto('/');
        await waitForHydration(page);
        await openTerminal(page);
        await run(page, 'about');

        await page.reload();
        await waitForHydration(page);

        await expect(terminal(page)).toHaveCount(0);
        await expect(launcher(page)).toHaveAttribute(
            'aria-label',
            'Open terminal'
        );
    });

    for (const colorScheme of ['light', 'dark'] as const) {
        test(`has no serious accessibility issues while open (${colorScheme})`, async ({
            page,
        }) => {
            await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
            await page.goto('/');
            await waitForHydration(page);
            await openTerminal(page);
            await run(page, 'help');

            const results = await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
                .include('section[role="dialog"]')
                .analyze();
            const blocking = results.violations
                .filter((violation) =>
                    ['serious', 'critical'].includes(violation.impact ?? '')
                )
                .map((violation) => violation.id);

            expect(blocking).toEqual([]);
        });
    }
});
