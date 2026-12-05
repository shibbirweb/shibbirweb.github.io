import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ChartLegend from '@/components/pages/articles/ArticleChart/ChartLegend';
import type { SeriesVisibility } from '@/components/pages/articles/ArticleChart/hooks/useSeriesVisibility';

const series = [
    { name: 'My split plan', values: [1, 2] },
    { name: 'No compaction', values: [3, 4] },
];

function visibility(
    overrides: Partial<SeriesVisibility> = {}
): SeriesVisibility {
    return {
        hidden: new Set(),
        isVisible: () => true,
        isLastVisible: () => false,
        toggle: vi.fn(),
        ...overrides,
    };
}

describe('ChartLegend', () => {
    it('names every line as a pressed toggle button with its series number', () => {
        render(
            <ChartLegend
                series={series}
                visibility={visibility()}
            />
        );

        const buttons = screen.getAllByRole('button');
        expect(buttons.map((button) => button.textContent)).toEqual([
            'My split plan',
            'No compaction',
        ]);
        for (const button of buttons) {
            expect(button).toHaveAttribute('aria-pressed', 'true');
        }
        expect(buttons[1].closest('li')).toHaveAttribute('data-series', '2');
    });

    it('labels the list so screen readers know the names are toggles', () => {
        render(
            <ChartLegend
                series={series}
                visibility={visibility()}
            />
        );

        expect(
            screen.getByRole('list', { name: 'Lines, click to hide or show' })
        ).toBeInTheDocument();
    });

    it('toggles the clicked line', async () => {
        const toggle = vi.fn();
        render(
            <ChartLegend
                series={series}
                visibility={visibility({ toggle })}
            />
        );

        await userEvent.click(
            screen.getByRole('button', { name: 'No compaction' })
        );

        expect(toggle).toHaveBeenCalledWith(1);
    });

    it('shows a hidden line as not pressed, with a Show title', () => {
        render(
            <ChartLegend
                series={series}
                visibility={visibility({ isVisible: (index) => index !== 1 })}
            />
        );

        const hidden = screen.getByRole('button', { name: 'No compaction' });
        expect(hidden).toHaveAttribute('aria-pressed', 'false');
        expect(hidden).toHaveAttribute('title', 'Show No compaction');
        expect(
            screen.getByRole('button', { name: 'My split plan' })
        ).toHaveAttribute('title', 'Hide My split plan');
    });

    it('disables the last line still shown', () => {
        render(
            <ChartLegend
                series={series}
                visibility={visibility({
                    isLastVisible: (index) => index === 0,
                })}
            />
        );

        expect(
            screen.getByRole('button', { name: 'My split plan' })
        ).toBeDisabled();
        expect(
            screen.getByRole('button', { name: 'No compaction' })
        ).toBeEnabled();
    });
});
