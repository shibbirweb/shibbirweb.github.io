import AxeBuilder from '@axe-core/playwright';
import type { Locator, Page } from '@playwright/test';
import {
    articleSource,
    articlesWithFence,
    expect,
    publishedArticles,
    test,
    waitForHydration,
} from '@tests/e2e/fixtures';

// The article blocks added for charts, folder trees and top-to-bottom flow
// diagrams, driven the way a reader uses them. Each group picks the first
// published article that uses the block, and skips when none does.

const chartArticles = articlesWithFence('chart');
const treeArticles = articlesWithFence('tree');
const topToBottomFlowArticles = publishedArticles().filter((article) =>
    /```reactflow[\s\S]*?direction:\s*TB/.test(articleSource(article.slug))
);

/** The first interactive chart on the page, scrolled into view. */
async function firstChart(page: Page): Promise<Locator> {
    const chart = page
        .locator('figure')
        .filter({ has: page.locator('svg[role="img"]') })
        .first();
    await chart.scrollIntoViewIfNeeded();
    await expect(chart.locator('svg[role="img"]')).toBeVisible();
    return chart;
}

async function blockingViolations(page: Page, selector: string) {
    const results = await new AxeBuilder({ page })
        .include(selector)
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
    return results.violations
        .filter((violation) =>
            ['serious', 'critical'].includes(violation.impact ?? '')
        )
        .map((violation) => violation.id);
}

test.describe('line charts', () => {
    test.skip(chartArticles.length === 0, 'no article uses a chart');

    test.beforeEach(async ({ page }) => {
        await page.goto(chartArticles[0].path);
        await waitForHydration(page);
    });

    test('draws the chart in place of its hidden source', async ({ page }) => {
        await firstChart(page);

        await expect(page.locator('pre.chart:visible')).toHaveCount(0);
        await expect(page.locator('pre.chart-error')).toHaveCount(0);
    });

    test('shows a tooltip with every line when the pointer is over the plot', async ({
        page,
        isMobile,
    }) => {
        test.skip(isMobile, 'touch devices have no hover');
        const chart = await firstChart(page);
        const plot = chart.locator('svg[role="img"]');
        const legendCount = await chart.getByRole('button').count();

        await plot.hover();

        const tooltip = chart.locator('[aria-live="polite"]');
        await expect(tooltip).toBeVisible();
        await expect(tooltip).toContainText(/\w+ \d+/);
        await expect(tooltip.getByRole('listitem')).toHaveCount(legendCount);
    });

    test('steps the readout with the keyboard', async ({ page }) => {
        const chart = await firstChart(page);
        const plot = chart.locator('[tabindex="0"]');

        await plot.focus();
        const tooltip = chart.locator('[aria-live="polite"]');
        await expect(tooltip).toBeVisible();
        const atEnd = await tooltip.locator('p').textContent();

        await page.keyboard.press('Home');
        await expect(tooltip.locator('p')).not.toHaveText(atEnd ?? '');
        await page.keyboard.press('End');
        await expect(tooltip.locator('p')).toHaveText(atEnd ?? '');
    });

    test('hides and shows a line from the legend, and never hides the last one', async ({
        page,
    }) => {
        const chart = await firstChart(page);
        const toggles = chart.getByRole('button');
        const lines = chart.locator('svg path[data-series]');
        const count = await toggles.count();
        test.skip(count < 2, 'a single line has nothing to toggle');

        await toggles.nth(count - 1).click();
        await expect(toggles.nth(count - 1)).toHaveAttribute(
            'aria-pressed',
            'false'
        );
        await expect(lines).toHaveCount(count - 1);

        for (let index = 0; index < count - 2; index += 1) {
            await toggles.nth(index).click();
        }
        await expect(toggles.nth(count - 2)).toBeDisabled();
        await expect(lines).toHaveCount(1);

        await toggles.nth(count - 1).click();
        await expect(lines).toHaveCount(2);
    });

    test('opens the numbers table from a clickable summary', async ({
        page,
    }) => {
        const table = page.locator('details.chart-table').first();
        const summary = table.locator('summary');
        await summary.scrollIntoViewIfNeeded();

        await expect(summary).toHaveCSS('cursor', 'pointer');
        await expect(table.locator('table')).toBeHidden();
        await summary.click();
        await expect(table.locator('tbody tr').first()).toBeVisible();
    });

    test('has no serious accessibility problems', async ({ page }) => {
        await firstChart(page);

        expect(
            await blockingViolations(page, 'figure:has(svg[role="img"])')
        ).toEqual([]);
    });
});

test.describe('folder trees', () => {
    test.skip(treeArticles.length === 0, 'no article uses a folder tree');

    test.beforeEach(async ({ page }) => {
        await page.goto(treeArticles[0].path);
        await waitForHydration(page);
    });

    test('shows every entry and never scrolls sideways', async ({ page }) => {
        const tree = page.locator('figure.file-tree').first();
        await tree.scrollIntoViewIfNeeded();

        await expect(tree.locator('.file-tree__name').first()).toBeVisible();
        const body = tree.locator('.file-tree__body');
        const overflow = await body.evaluate(
            (element) => element.scrollWidth - element.clientWidth
        );
        expect(overflow).toBeLessThanOrEqual(1);
    });

    test('folds and unfolds a folder', async ({ page }) => {
        const folder = page.locator('figure.file-tree details').first();
        test.skip(
            (await folder.count()) === 0,
            'the tree has no nested folder to fold'
        );
        const summary = folder.locator(':scope > summary');
        const firstChild = folder.locator(':scope > .file-tree__list');
        await summary.scrollIntoViewIfNeeded();

        await summary.click();
        await expect(firstChild).toBeHidden();
        await summary.click();
        await expect(firstChild).toBeVisible();
    });

    test('has no serious accessibility problems', async ({ page }) => {
        await page.locator('figure.file-tree').first().scrollIntoViewIfNeeded();

        expect(await blockingViolations(page, 'figure.file-tree')).toEqual([]);
    });
});

test.describe('top-to-bottom flow diagrams', () => {
    test.skip(
        topToBottomFlowArticles.length === 0,
        'no article uses a top-to-bottom flow diagram'
    );

    test('connects the boxes top to bottom in the interactive view', async ({
        page,
    }) => {
        await page.goto(topToBottomFlowArticles[0].path);
        await waitForHydration(page);
        // Each diagram mounts in a host right after its hidden source block.
        const target = page
            .locator(
                'xpath=//pre[contains(@class, "reactflow") and contains(., "direction: TB")]/following-sibling::*[1]'
            )
            .first();
        await target.scrollIntoViewIfNeeded();

        await target.getByRole('button', { name: 'Interactive' }).click();

        const handles = target.locator('.react-flow__handle');
        await expect(handles.first()).toBeAttached();
        const positions = await handles.evaluateAll((elements) =>
            elements.map((element) => element.getAttribute('data-handlepos'))
        );
        expect(new Set(positions)).toEqual(new Set(['top', 'bottom']));
        await expect(target.getByText('React Flow')).toHaveCount(0);
    });
});
