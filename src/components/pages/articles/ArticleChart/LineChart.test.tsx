import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import LineChart from '@/components/pages/articles/ArticleChart/LineChart';
import type { ChartSpec } from '@/lib/chartSpec';
import { stubResizeObserverWidth } from '@tests/helpers/fixedWidthResizeObserver';

const spec: ChartSpec = {
    title: 'Context sent at each turn',
    xLabel: 'Turn of the work',
    xName: 'Turn',
    xStart: 1,
    yLabel: 'Thousands of tokens',
    ySuffix: 'k',
    series: [
        { name: 'My split plan', values: [17, 21, 25, 17] },
        { name: 'Compacted at 400k', values: [12, 16, 40, 44] },
        { name: 'No compaction', values: [12, 16, 404, 488] },
    ],
};

function plotArea() {
    return screen.getByRole('img', { name: /Context sent at each turn/ })
        .parentElement as HTMLElement;
}

/** The y tick labels: the only text anchored at its end (left of the axis). */
function yTickLabels(): string[] {
    return Array.from(
        document.querySelectorAll('svg text[text-anchor="end"]')
    ).map((text) => text.textContent ?? '');
}

describe('LineChart', () => {
    let restore: () => void;

    beforeEach(() => {
        restore = stubResizeObserverWidth(640);
    });

    afterEach(() => {
        restore();
    });

    it('shows the title, a legend toggle per line, and one path per line', () => {
        render(<LineChart spec={spec} />);

        expect(
            screen.getByText('Context sent at each turn', {
                selector: 'figcaption',
            })
        ).toBeInTheDocument();
        expect(screen.getAllByRole('button')).toHaveLength(3);
        expect(document.querySelectorAll('svg path')).toHaveLength(3);
    });

    it('names the lines shown in the plot for screen readers', () => {
        render(<LineChart spec={spec} />);

        expect(
            screen.getByRole('img', {
                name: 'Context sent at each turn. Lines shown: My split plan, Compacted at 400k, No compaction.',
            })
        ).toBeInTheDocument();
    });

    it('reads every line at the last point when focused, and steps with the arrow keys', async () => {
        render(<LineChart spec={spec} />);

        await userEvent.tab();
        await userEvent.tab();
        await userEvent.tab();
        await userEvent.tab();
        expect(plotArea()).toHaveFocus();
        expect(screen.getByText('Turn 4')).toBeInTheDocument();
        expect(
            screen.getByText('488k', { selector: 'span' })
        ).toBeInTheDocument();

        await userEvent.keyboard('{ArrowLeft}');
        expect(screen.getByText('Turn 3')).toBeInTheDocument();
        expect(
            screen.getByText('404k', { selector: 'span' })
        ).toBeInTheDocument();
    });

    it('hides a line from the legend, drops it from the tooltip, and refits the y axis', async () => {
        render(<LineChart spec={spec} />);
        expect(yTickLabels().at(-1)).toBe('500k');

        await userEvent.click(
            screen.getByRole('button', { name: 'No compaction' })
        );

        expect(
            screen.getByRole('button', { name: 'No compaction' })
        ).toHaveAttribute('aria-pressed', 'false');
        expect(document.querySelectorAll('svg path')).toHaveLength(2);
        expect(yTickLabels().at(-1)).toBe('50k');

        act(() => plotArea().focus());
        const tooltip = screen.getByText('Turn 4').parentElement as HTMLElement;
        expect(
            within(tooltip).queryByText('No compaction')
        ).not.toBeInTheDocument();
    });

    it('keeps a line its colour when another is hidden', async () => {
        render(<LineChart spec={spec} />);

        await userEvent.click(
            screen.getByRole('button', { name: 'My split plan' })
        );

        const seriesNumbers = Array.from(
            document.querySelectorAll<SVGPathElement>('svg path')
        ).map((path) => path.dataset.series);
        expect(seriesNumbers.sort()).toEqual(['2', '3']);
    });

    it('will not hide the last line still shown', async () => {
        render(<LineChart spec={spec} />);

        await userEvent.click(
            screen.getByRole('button', { name: 'My split plan' })
        );
        await userEvent.click(
            screen.getByRole('button', { name: 'Compacted at 400k' })
        );

        expect(
            screen.getByRole('button', { name: 'No compaction' })
        ).toBeDisabled();
        expect(document.querySelectorAll('svg path')).toHaveLength(1);
    });

    it('draws nothing in the plot until it has been measured', () => {
        restore();
        restore = () => {};
        render(<LineChart spec={spec} />);

        expect(screen.queryByRole('img')).not.toBeInTheDocument();
        expect(screen.getAllByRole('button')).toHaveLength(3);
    });
});
