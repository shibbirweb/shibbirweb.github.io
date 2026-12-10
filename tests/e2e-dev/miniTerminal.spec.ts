import { expect, test } from '@tests/e2e/fixtures';
import { openOnDevServer } from '@tests/e2e-dev/devServer';

// The terminal window is a lazy chunk with CSS Module features the export's
// webpack build and Turbopack compile differently (@starting-style, the fold
// clip-path), so open it under `next dev` too: it must compile, unfold, and
// answer a command without the Next error dialog or a page error.
test.describe('mini terminal on the dev server', () => {
    test('opens and answers a command', async ({ page }) => {
        await openOnDevServer(page, '/');

        await page.getByRole('button', { name: 'Open terminal' }).click();
        const terminal = page.getByRole('dialog', { name: 'Terminal' });
        await expect(terminal).toHaveAttribute('data-state', 'open');

        const prompt = page.getByRole('textbox', { name: 'Command' });
        await prompt.fill('help');
        await prompt.press('Enter');

        await expect(page.getByRole('log')).toContainText('COMMAND');
        await expect(page.locator('[data-nextjs-dialog-content]')).toHaveCount(
            0
        );
    });
});
