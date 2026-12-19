import { expect, test } from '@tests/e2e/fixtures';
import { openOnDevServer } from '@tests/e2e-dev/devServer';

// The winter effect is a lazy chunk (the snow loop, its CSS Module and
// three.js for the snow cleaner) that the export's webpack build and Turbopack
// compile differently, so bring it on under `next dev` too: it must compile
// and start snowing without the Next error dialog or a page error. The
// browser's clock is pinned to mid-December, when it comes on by itself.
test.describe('winter page effect on the dev server', () => {
    test.use({ today: new Date('2026-12-15T12:00:00') });

    test('loads and starts snowing', async ({ page }) => {
        await openOnDevServer(page, '/');

        // Past the 5 second hold after load that page effects wait out.
        await page.clock.runFor(6_000);

        await expect(page.getByTestId('snowfall')).toHaveAttribute(
            'data-snowing',
            'true'
        );
        await expect(page.locator('[data-nextjs-dialog-content]')).toHaveCount(
            0
        );
    });
});
