import { expect, test } from '@tests/e2e/fixtures';
import { openOnDevServer } from '@tests/e2e-dev/devServer';

// The OG components archive exists only under `next dev` (its route file ends
// in .dev.tsx), so no other suite ever loads it. These specs cover the route
// compiling, the retired components still running there, and the Studio menu
// leading to it.

const ARCHIVE_PATH = '/studio/og-components';

test.describe('OG components studio', () => {
    test('the archive page compiles and renders', async ({ page }) => {
        await openOnDevServer(page, ARCHIVE_PATH);

        await expect(
            page.getByRole('heading', { level: 1, name: 'OG Components' })
        ).toBeVisible();
        await expect(
            page.getByRole('region', {
                name: 'GitHub activity spotlight wordmark',
            })
        ).toBeVisible();
    });

    test('the original footer wordmark still draws its activity graph', async ({
        page,
    }) => {
        await openOnDevServer(page, ARCHIVE_PATH);
        const canvas = page.locator('#footer-signature-spotlight canvas');
        await canvas.scrollIntoViewIfNeeded();

        // No proxy mock: the fixture blocks it, so the decorative graph shows.
        await expect
            .poll(() =>
                canvas.evaluate((element) => {
                    const graph = element as HTMLCanvasElement;
                    const context = graph.getContext('2d');
                    if (!context || graph.width === 0 || graph.height === 0) {
                        return 0;
                    }
                    const { data } = context.getImageData(
                        0,
                        0,
                        graph.width,
                        graph.height
                    );
                    let painted = 0;
                    for (let i = 3; i < data.length; i += 4) {
                        if (data[i] > 0) {
                            painted++;
                        }
                    }
                    return painted;
                })
            )
            .toBeGreaterThan(0);
    });

    test('the Studio menu leads to the archive', async ({ page, isMobile }) => {
        test.skip(isMobile, 'the desktop Studio dropdown');
        await openOnDevServer(page, '/uses');

        // Hover opens the dropdown for a mouse (a click would then toggle it
        // shut again), so open it the way a mouse visitor does.
        await page.getByRole('button', { name: 'Studio' }).hover();
        await page.getByRole('menuitem', { name: 'OG Components' }).click();

        await expect(page).toHaveURL(ARCHIVE_PATH);
        await expect(
            page.getByRole('heading', { level: 1, name: 'OG Components' })
        ).toBeVisible();
    });
});
