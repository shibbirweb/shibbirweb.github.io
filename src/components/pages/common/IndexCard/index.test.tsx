import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import IndexCard from '@/components/pages/common/IndexCard';

function renderCard(className?: string) {
    return render(
        <ul>
            <IndexCard
                index={2}
                className={className}
            >
                <h3>Card title</h3>
            </IndexCard>
        </ul>
    );
}

describe('IndexCard', () => {
    it('renders its content inside a list item', () => {
        renderCard();

        const card = screen.getByRole('listitem');
        expect(card).toContainElement(
            screen.getByRole('heading', { name: 'Card title' })
        );
    });

    it('is a spotlight surface and the hover group for its tags', () => {
        renderCard();

        const card = screen.getByRole('listitem');
        expect(card).toHaveAttribute('data-spotlight-surface', 'true');
        expect(card).toHaveClass('group/card');
    });

    it('sets its hues from its index', () => {
        renderCard();

        expect(
            screen.getByRole('listitem').style.getPropertyValue('--glow-a')
        ).toMatch(/^oklch\(/);
    });

    it('keeps the ribbon and lit edge out of the accessibility tree', () => {
        const { container } = renderCard();

        expect(container.querySelectorAll('li > [aria-hidden]')).toHaveLength(
            2
        );
    });

    it('adds the classes the caller passes', () => {
        renderCard('lg:col-span-13');

        expect(screen.getByRole('listitem')).toHaveClass('lg:col-span-13');
    });
});
