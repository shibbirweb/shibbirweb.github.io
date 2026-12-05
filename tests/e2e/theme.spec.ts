import type { Page } from '@playwright/test';
import { expect, test, waitForHydration } from '@tests/e2e/fixtures';

async function resolvedTheme(page: Page) {
    return page.evaluate(() => document.documentElement.dataset.theme);
}

async function chooseTheme(page: Page, isMobile: boolean, label: string) {
    if (isMobile) {
        await page.getByRole('button', { name: 'Open menu' }).click();
        await page.getByRole('button', { name: `${label} theme` }).click();
        return;
    }
    // The desktop button flips the theme, so click it only when the page is
    // not already showing the requested one.
    await waitForHydration(page);
    const target = label.toLowerCase();
    if ((await resolvedTheme(page)) !== target) {
        await page
            .getByRole('button', { name: `Switch to ${target} theme` })
            .click();
    }
}

test.describe('theme', () => {
    test('follows the system colour scheme by default', async ({ page }) => {
        await page.emulateMedia({ colorScheme: 'dark' });
        await page.goto('/');
        expect(await resolvedTheme(page)).toBe('dark');

        await page.emulateMedia({ colorScheme: 'light' });
        await page.reload();
        expect(await resolvedTheme(page)).toBe('light');
    });

    test('remembers a chosen theme across reloads', async ({
        page,
        isMobile,
    }) => {
        await page.emulateMedia({ colorScheme: 'light' });
        await page.goto('/');
        await chooseTheme(page, isMobile, 'Dark');

        await expect.poll(() => resolvedTheme(page)).toBe('dark');
        expect(
            await page.evaluate(() => window.localStorage.getItem('theme'))
        ).toBe('dark');

        await page.reload();
        expect(await resolvedTheme(page)).toBe('dark');
    });

    test('keeps a saved light choice on a dark system', async ({
        page,
        isMobile,
    }) => {
        await page.emulateMedia({ colorScheme: 'dark' });
        await page.goto('/');
        await chooseTheme(page, isMobile, 'Light');

        await expect.poll(() => resolvedTheme(page)).toBe('light');

        await page.reload();
        expect(await resolvedTheme(page)).toBe('light');
    });

    test('offers only light and dark', async ({ page, isMobile }) => {
        await page.goto('/');
        if (isMobile) {
            await page.getByRole('button', { name: 'Open menu' }).click();
            const buttons = page
                .getByRole('group', { name: 'Theme' })
                .getByRole('button');
            await expect(buttons).toHaveCount(2);
            await expect(buttons.first()).toHaveAccessibleName('Light theme');
            await expect(buttons.last()).toHaveAccessibleName('Dark theme');
            return;
        }
        await waitForHydration(page);
        const themeSwitch = page.getByRole('button', {
            name: /^Switch to (dark|light) theme$/,
        });
        await expect(themeSwitch).toHaveCount(1);
        await expect(page.getByRole('menu')).toHaveCount(0);
    });

    test('flips between light and dark with one click on desktop', async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, 'phones use the two-button toggle in the menu');
        await page.emulateMedia({ colorScheme: 'light' });
        await page.goto('/');
        await waitForHydration(page);

        await page
            .getByRole('button', { name: 'Switch to dark theme' })
            .click();
        await expect.poll(() => resolvedTheme(page)).toBe('dark');
        await expect(
            page.getByRole('button', { name: 'Switch to light theme' })
        ).toBeVisible();

        await page
            .getByRole('button', { name: 'Switch to light theme' })
            .click();
        await expect.poll(() => resolvedTheme(page)).toBe('light');
    });

    test('morphs the one switch icon from sun to moon', async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, 'the morphing switch is the desktop control');
        await page.emulateMedia({ colorScheme: 'light' });
        await page.goto('/');
        await waitForHydration(page);
        const themeSwitch = page.getByRole('button', {
            name: /^Switch to (dark|light) theme$/,
        });
        // The body circle is the sun core (r 4) or the moon disc (r 9).
        const bodyCircle = themeSwitch.locator('svg > circle').first();

        await expect(themeSwitch.locator('svg')).toHaveCount(1);
        await expect(bodyCircle).toHaveAttribute('r', '4');
        await themeSwitch.click();

        await expect(themeSwitch.locator('svg')).toHaveCount(1);
        await expect(bodyCircle).toHaveAttribute('r', '9');
        await expect
            .poll(() =>
                bodyCircle.evaluate((circle) => getComputedStyle(circle).r)
            )
            .toBe('9px');
    });

    test('applies the saved theme before any app code runs', async ({
        page,
    }) => {
        // With every Next.js chunk blocked, only the inline ThemeScript in
        // <head> can set the attribute, which proves there is no flash.
        await page.route('**/_next/static/chunks/**', (route) => route.abort());
        await page.addInitScript(() => {
            window.localStorage.setItem('theme', 'dark');
        });
        await page.emulateMedia({ colorScheme: 'light' });
        await page.goto('/', { waitUntil: 'domcontentloaded' });

        expect(await resolvedTheme(page)).toBe('dark');
    });
});
