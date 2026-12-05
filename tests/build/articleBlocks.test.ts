import { describe, expect, it } from 'vitest';
import { parseFlowDiagram } from '@/components/pages/articles/FlowDiagram/parseFlowDiagram';
import { parseChartSpec } from '@/lib/chartSpec';
import { articleSlugs, loadPage } from '@tests/build/helpers';

// What the static export ships for the article blocks that need no build image:
// a ```chart block is a hidden JSON source plus a "Show the numbers" table (what
// readers without JavaScript and browser reading modes get), and a ```tree block
// is plain HTML that folds with <details>, so it works with no script at all.

const articlePages = articleSlugs().map((slug) => ({
    slug,
    page: loadPage(`articles/${slug}.html`),
}));

const chartPages = articlePages.filter(({ page }) =>
    page.querySelector('pre.chart')
);
const treePages = articlePages.filter(({ page }) =>
    page.querySelector('figure.file-tree')
);
const topToBottomFlowPages = articlePages.filter(({ page }) =>
    Array.from(page.querySelectorAll('pre.reactflow')).some(
        (block) => parseFlowDiagram(block.textContent ?? '').direction === 'TB'
    )
);

describe('chart blocks in the export', () => {
    it('has an article with a chart to check', () => {
        expect(chartPages.length).toBeGreaterThan(0);
    });

    it.each(chartPages)(
        '$slug hides each chart source and keeps it valid',
        ({ page }) => {
            for (const block of page.querySelectorAll('pre.chart')) {
                expect(block.hasAttribute('hidden')).toBe(true);
                expect(() =>
                    parseChartSpec(block.textContent ?? '')
                ).not.toThrow();
            }
        }
    );

    it.each(chartPages)(
        '$slug follows each chart with a collapsed table holding every value',
        ({ page }) => {
            for (const block of page.querySelectorAll('pre.chart')) {
                const spec = parseChartSpec(block.textContent ?? '');
                const table = block.nextElementSibling;

                expect(table?.matches('details.chart-table')).toBe(true);
                expect(table?.hasAttribute('open')).toBe(false);
                expect(table?.querySelector('summary')?.textContent).toBe(
                    `Show the numbers: ${spec.title}`
                );
                expect(table?.querySelectorAll('tbody tr')).toHaveLength(
                    spec.series[0].values.length
                );
                expect(table?.querySelectorAll('thead th')).toHaveLength(
                    spec.series.length + 1
                );
            }
        }
    );

    it('ships no chart that failed to parse', () => {
        for (const { page } of articlePages) {
            expect(page.querySelector('pre.chart-error')).toBeNull();
        }
    });
});

describe('folder tree blocks in the export', () => {
    it('has an article with a folder tree to check', () => {
        expect(treePages.length).toBeGreaterThan(0);
    });

    it.each(treePages)(
        '$slug ships each tree as plain HTML entries on the code-block surface',
        ({ page }) => {
            for (const tree of page.querySelectorAll('figure.file-tree')) {
                expect(tree.classList.contains('code-block')).toBe(true);
                expect(
                    tree.querySelectorAll('.file-tree__item').length
                ).toBeGreaterThan(0);
                expect(tree.querySelector('script')).toBeNull();
                expect(tree.querySelector('[data-code-copy]')).toBeNull();
            }
        }
    );

    it.each(treePages)('$slug opens every folder by default', ({ page }) => {
        for (const folder of page.querySelectorAll(
            'figure.file-tree details'
        )) {
            expect(folder.hasAttribute('open')).toBe(true);
        }
    });
});

describe('top-to-bottom flow diagrams in the export', () => {
    it('ships at least one flow diagram that runs top to bottom', () => {
        expect(topToBottomFlowPages.length).toBeGreaterThan(0);
    });
});
