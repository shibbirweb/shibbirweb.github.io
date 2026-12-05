import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProjectDescription from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription';

const description =
    'Plans a task too big for one session as a README plus short part files.';

/** jsdom has no layout, so give every paragraph the heights a browser would. */
function paragraphsMeasure(scrollHeight: number, clientHeight: number) {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(
        scrollHeight
    );
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(
        clientHeight
    );
}

function renderDescription() {
    return render(
        <ProjectDescription
            projectName="Split Plan"
            description={description}
        />
    );
}

describe('ProjectDescription', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('clamps the full text to three lines', () => {
        renderDescription();

        const paragraph = screen.getByText(description);
        expect(paragraph).toHaveTextContent(description);
        expect(paragraph).toHaveClass('line-clamp-3');
    });

    it('lets its wrapper, not the clamped paragraph, take a stretched card height', () => {
        renderDescription();

        const paragraph = screen.getByText(description);
        expect(paragraph).not.toHaveClass('grow');
        expect(paragraph.parentElement).toHaveClass('grow');
    });

    it('shows no toggle when the text fits in three lines', () => {
        paragraphsMeasure(69, 69);
        renderDescription();

        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('offers "Read more" when the text overflows the clamp', () => {
        paragraphsMeasure(140, 69);
        renderDescription();

        const toggle = screen.getByRole('button', {
            name: 'Read more of the Split Plan description',
        });
        expect(toggle).toHaveAttribute(
            'aria-controls',
            screen.getByText(description).id
        );
    });

    it('reveals the whole description and folds it back', async () => {
        paragraphsMeasure(140, 69);
        const user = userEvent.setup();
        renderDescription();

        await user.click(screen.getByRole('button', { name: /Read more/ }));

        const toggle = screen.getByRole('button', { name: /Read less/ });
        expect(toggle).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText(description)).not.toHaveClass('line-clamp-3');

        await user.click(toggle);

        expect(
            screen.getByRole('button', { name: /Read more/ })
        ).toHaveAttribute('aria-expanded', 'false');
        expect(screen.getByText(description)).toHaveClass('line-clamp-3');
    });
});
