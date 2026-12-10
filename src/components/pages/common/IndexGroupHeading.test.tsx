import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import IndexGroupHeading from '@/components/pages/common/IndexGroupHeading';

// The count is split across elements ("05" plus a screen reader " projects"),
// so match the innermost element whose full text is the spoken count.
function getCount(spokenCount: string) {
    return screen.getByText(
        (_, element) =>
            element?.textContent === spokenCount &&
            ![...element.children].some(
                (child) => child.textContent === spokenCount
            )
    );
}

describe('IndexGroupHeading', () => {
    it('renders the title as a level 3 heading', () => {
        render(
            <IndexGroupHeading
                title="Hobby Projects"
                count={5}
            />
        );

        expect(
            screen.getByRole('heading', { level: 3, name: 'Hobby Projects' })
        ).toBeInTheDocument();
    });

    it('shows the project count zero-padded and spelled out for screen readers', () => {
        render(
            <IndexGroupHeading
                title="Hobby Projects"
                count={5}
            />
        );

        const count = getCount('05 projects');
        expect(count.lastElementChild).toHaveTextContent('projects');
        expect(count.lastElementChild).toHaveClass('sr-only');
    });

    it('leaves two digit counts as they are', () => {
        render(
            <IndexGroupHeading
                title="Packages & Plugins"
                count={12}
            />
        );

        expect(getCount('12 projects')).toBeInTheDocument();
    });

    it('can be the page-level h2 with an id, and name its items', () => {
        render(
            <IndexGroupHeading
                title="On the Desk"
                count={5}
                headingLevel="h2"
                headingId="desk-heading"
                itemLabel="cards"
            />
        );

        expect(
            screen.getByRole('heading', { level: 2, name: 'On the Desk' })
        ).toHaveAttribute('id', 'desk-heading');
        expect(getCount('05 cards')).toBeInTheDocument();
    });
});
