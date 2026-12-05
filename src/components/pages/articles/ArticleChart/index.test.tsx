import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import ArticleCharts from '@/components/pages/articles/ArticleChart';
import { stubResizeObserverWidth } from '@tests/helpers/fixedWidthResizeObserver';

function addChartBlock(title: string): HTMLPreElement {
    const block = document.createElement('pre');
    block.className = 'chart not-prose';
    block.hidden = true;
    block.textContent = JSON.stringify({
        title,
        x: { label: 'Turn' },
        y: { label: 'Tokens' },
        series: [{ name: 'Split plan', values: [17, 21, 25] }],
    });
    document.body.appendChild(block);
    return block;
}

describe('ArticleCharts', () => {
    let restore: () => void;

    beforeEach(() => {
        restore = stubResizeObserverWidth(600);
    });

    afterEach(() => {
        restore();
        document.body.innerHTML = '';
    });

    it('renders nothing of its own when the page has no chart', () => {
        const { container } = render(<ArticleCharts />);

        expect(container).toBeEmptyDOMElement();
    });

    it('draws each chart block in place, right after its hidden source', async () => {
        const first = addChartBlock('First chart');
        addChartBlock('Second chart');

        render(<ArticleCharts />);

        const chart = await screen.findByRole('img', { name: /First chart/ });
        expect(
            await screen.findByRole('img', { name: /Second chart/ })
        ).toBeInTheDocument();
        expect(first.nextElementSibling).toContainElement(chart);
        expect(first).not.toBeVisible();
    });
});
