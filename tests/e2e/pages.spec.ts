import { nowSections } from '@/app/now/contents';
import {
    resumeHeadline,
    resumeName,
    resumeSections,
} from '@/app/resume/contents';
import { usesChapters, usesSections } from '@/app/uses/contents';
import { expect, test, waitForHydration } from '@tests/e2e/fixtures';

test.describe('resume', () => {
    test('shows the resume with every section', async ({ page }) => {
        await page.goto('/resume');
        const main = page.locator('main');

        await expect(main.getByRole('heading', { level: 1 })).toContainText(
            resumeName
        );
        for (const section of resumeSections) {
            await expect(
                main.getByRole('heading', { name: section.label, exact: true })
            ).toBeAttached();
        }
    });

    test('swaps the screen card for the printed CV layout in print', async ({
        page,
    }) => {
        await page.goto('/resume');
        const screenCard = page.getByTestId('resume-screen');
        const printLayout = page.getByTestId('resume-print');

        await expect(screenCard).toBeVisible();
        await expect(printLayout).toBeHidden();

        await page.emulateMedia({ media: 'print' });

        await expect(screenCard).toBeHidden();
        await expect(printLayout).toBeVisible();
        await expect(
            printLayout.locator('header').getByText(resumeName, { exact: true })
        ).toBeVisible();
        await expect(printLayout.getByText(resumeHeadline)).toBeVisible();
        for (const section of resumeSections) {
            await expect(
                printLayout.getByRole('heading', {
                    level: 2,
                    name: section.label,
                    exact: true,
                })
            ).toBeVisible();
        }
    });

    test('prints a white page even in dark mode', async ({ page }) => {
        await page.emulateMedia({ colorScheme: 'dark' });
        await page.goto('/resume');
        await waitForHydration(page);
        await expect(page.locator('html')).toHaveAttribute(
            'data-theme',
            'dark'
        );

        await page.emulateMedia({ media: 'print', colorScheme: 'dark' });

        // With "Background graphics" on, Chrome paints the page margins from
        // <html>, so both it and <body> must be white and light-scheme.
        for (const selector of ['html', 'body']) {
            await expect(page.locator(selector)).toHaveCSS(
                'background-color',
                'rgb(255, 255, 255)'
            );
        }
        await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
    });

    test('prints the resume on a single A4 page', async ({
        page,
    }, testInfo) => {
        // The PDF does not depend on the viewport, so one project is enough.
        test.skip(
            testInfo.project.name !== 'desktop',
            'The printed page is the same at every viewport'
        );
        await page.goto('/resume');
        await waitForHydration(page);

        // preferCSSPageSize applies the @page size and margins from
        // ResumePrint.module.css, as a browser print dialog does.
        const pdf = await page.pdf({ preferCSSPageSize: true });
        const pageCount = pdf
            .toString('latin1')
            .match(/\/Type\s*\/Page(?!s)/g)?.length;

        expect(pageCount).toBe(1);
    });

    test('prints the page when "Download PDF" is clicked', async ({ page }) => {
        await page.addInitScript(() => {
            window.print = () => {
                document.body.dataset.printed = 'true';
            };
        });
        await page.goto('/resume');
        await page.getByRole('button', { name: 'Download PDF' }).click();

        await expect(page.locator('body')).toHaveAttribute(
            'data-printed',
            'true'
        );
    });
});

test.describe('now and uses', () => {
    test('shows every "now" card', async ({ page }) => {
        await page.goto('/now');

        for (const section of nowSections) {
            await expect(
                page.getByRole('heading', { name: section.title, exact: true })
            ).toBeAttached();
        }
    });

    test('shows every "uses" card', async ({ page }) => {
        await page.goto('/uses');

        for (const section of usesSections) {
            await expect(
                page.getByRole('heading', { name: section.title, exact: true })
            ).toBeAttached();
        }
    });
    test('groups the "uses" cards under their chapter headings', async ({
        page,
    }) => {
        await page.goto('/uses');

        for (const chapter of usesChapters) {
            const region = page.getByRole('region', { name: chapter.title });
            await expect(region).toHaveAttribute('id', chapter.id);
            await expect(region.getByRole('heading', { level: 3 })).toHaveCount(
                chapter.sections.length
            );
        }
    });

    test('links a "uses" tool tag to its site in a new tab', async ({
        page,
    }) => {
        await page.goto('/uses');

        const docker = page
            .getByRole('link', { name: 'Docker website' })
            .first();
        await expect(docker).toHaveAttribute('href', 'https://www.docker.com');
        await expect(docker).toHaveAttribute('target', '_blank');
        // A linked tag is a real touch target, at least 24px tall (WCAG 2.2).
        const box = await docker.boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(24);
    });

    test('splits paired "uses" cards in the golden ratio, stacking them on small screens', async ({
        page,
    }) => {
        await page.goto('/uses');
        await waitForHydration(page);

        const firstChapter = usesChapters[0];
        const cards = page
            .getByRole('region', { name: firstChapter.title })
            .locator('li[data-spotlight-surface]');
        const major = await cards.nth(0).boundingBox();
        const minor = await cards.nth(1).boundingBox();
        expect(major).not.toBeNull();
        expect(minor).not.toBeNull();

        const viewportWidth = page.viewportSize()?.width ?? 0;
        if (viewportWidth >= 1024) {
            // 13 of 21 columns beside 8: about 1.618 once the gap is counted.
            const ratio = major!.width / minor!.width;
            expect(ratio).toBeGreaterThan(1.5);
            expect(ratio).toBeLessThan(1.75);
            expect(Math.abs(major!.y - minor!.y)).toBeLessThan(1);
            expect(Math.abs(major!.height - minor!.height)).toBeLessThan(1);
        } else {
            expect(Math.abs(major!.width - minor!.width)).toBeLessThan(1);
            expect(minor!.y).toBeGreaterThan(major!.y + major!.height - 1);
        }
    });
});

test.describe('now layout', () => {
    test('sets the "now" cards in two golden columns that end level, stacking them on small screens', async ({
        page,
    }) => {
        await page.goto('/now');
        await waitForHydration(page);

        const columns = page.locator(
            'main ul:has(> li[data-spotlight-surface])'
        );
        await expect(columns).toHaveCount(2);
        const major = await columns.nth(0).boundingBox();
        const minor = await columns.nth(1).boundingBox();
        expect(major).not.toBeNull();
        expect(minor).not.toBeNull();

        const viewportWidth = page.viewportSize()?.width ?? 0;
        if (viewportWidth >= 1024) {
            // 13 of 21 columns beside 8: about 1.618 once the gap is counted.
            const ratio = major!.width / minor!.width;
            expect(ratio).toBeGreaterThan(1.5);
            expect(ratio).toBeLessThan(1.75);
            expect(Math.abs(major!.y - minor!.y)).toBeLessThan(1);

            // The last card of each column grows, so both columns end level.
            const lastMajor = await columns
                .nth(0)
                .locator('> li')
                .last()
                .boundingBox();
            const lastMinor = await columns
                .nth(1)
                .locator('> li')
                .last()
                .boundingBox();
            expect(
                Math.abs(
                    lastMajor!.y +
                        lastMajor!.height -
                        (lastMinor!.y + lastMinor!.height)
                )
            ).toBeLessThan(1);
        } else {
            expect(Math.abs(major!.width - minor!.width)).toBeLessThan(1);
            expect(minor!.y).toBeGreaterThan(major!.y + major!.height - 1);
        }
    });

    test('fits every "now" card to its content except the last of a column', async ({
        page,
    }) => {
        await page.goto('/now');
        await waitForHydration(page);

        const cards = page.locator(
            'main ul > li[data-spotlight-surface]:not(:last-child)'
        );
        const count = await cards.count();
        expect(count).toBeGreaterThan(0);
        for (let index = 0; index < count; index++) {
            // A card's content ends at its bottom padding (20px), so a card
            // stretched by a row partner would leave more space below it.
            const spaceBelowContent = await cards
                .nth(index)
                .evaluate((card) => {
                    // The ribbon and lit edge are aria-hidden decoration.
                    const content = [...card.children].filter(
                        (child) => !child.hasAttribute('aria-hidden')
                    );
                    const contentBottom = Math.max(
                        ...content.map(
                            (child) => child.getBoundingClientRect().bottom
                        )
                    );

                    return card.getBoundingClientRect().bottom - contentBottom;
                });
            expect(spaceBelowContent).toBeLessThan(24);
        }
    });
});

test.describe('section page tops', () => {
    // The breadcrumb names these pages, so the h1 and intro stay for screen
    // readers and search engines but are not shown.
    for (const [path, heading] of [
        ['/articles', 'Articles'],
        ['/articles/series', 'Series'],
        ['/articles/search?q=git', 'Search articles'],
        ['/uses', 'Uses'],
        ['/now', "What I'm Doing Now"],
    ]) {
        test(`${path} keeps its h1 for screen readers only`, async ({
            page,
        }) => {
            await page.goto(path);
            const h1 = page.getByRole('heading', { level: 1, name: heading });

            await expect(h1).toBeAttached();
            await expect(h1).toHaveClass(/sr-only/);
            await expect(h1.locator('+ p')).toHaveClass(/sr-only/);
            await expect(
                page.getByRole('navigation', { name: 'Breadcrumb' })
            ).toBeVisible();
        });
    }

    test('/now shows when it was last updated beside the breadcrumb', async ({
        page,
    }) => {
        await page.goto('/now');

        await expect(page.getByText(/^Last updated/)).toBeVisible();
    });
});

test.describe('error and status pages', () => {
    test('answers an unknown URL with the 404 page', async ({ page }) => {
        const response = await page.goto('/this-page-does-not-exist');

        expect(response?.status()).toBe(404);
        await expect(
            page.getByRole('heading', { name: 'This page wandered off' })
        ).toBeVisible();
        await page.getByRole('link', { name: 'Back home' }).click();
        await expect(page).toHaveURL(/\/$/);
    });

    test('reports the connection as online on the network status page', async ({
        page,
    }) => {
        await page.goto('/network-status');

        await expect(page.locator('[data-network-root]')).toHaveAttribute(
            'data-status',
            'online',
            { timeout: 10_000 }
        );
    });
});
