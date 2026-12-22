import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HeroName from '@/components/pages/home/HeroArea/HeroName';

function renderHeroName() {
    return render(
        <HeroName
            givenName="Shibbir"
            familyName="Ahmed"
            title="Senior Full-Stack & AI Engineer"
        />
    );
}

describe('HeroName', () => {
    it('renders the full name as the one page heading', () => {
        renderHeroName();

        const headings = screen.getAllByRole('heading', { level: 1 });
        expect(headings).toHaveLength(1);
        expect(headings[0]).toHaveAccessibleName('Shibbir Ahmed');
        expect(headings[0]).toHaveTextContent(/^Shibbir Ahmed$/);
    });

    it('sets the title as a plain paragraph after the name', () => {
        renderHeroName();

        const title = screen.getByText('Senior Full-Stack & AI Engineer');
        expect(title.tagName).toBe('P');
        expect(
            screen
                .getByRole('heading', { level: 1 })
                .compareDocumentPosition(title) &
                Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
    });

    it('wraps the heading in the shine, which clips its gradient to the text', () => {
        renderHeroName();

        expect(
            screen.getByRole('heading', { level: 1 }).parentElement
        ).toHaveClass('bg-clip-text');
    });

    it('hides the dither canvas from screen readers and leaves the name alone', () => {
        const { container } = renderHeroName();

        const canvas = container.querySelector('canvas');
        expect(canvas?.closest('[aria-hidden="true"]')).not.toBeNull();
        expect(
            screen.getByRole('heading', { level: 1 }).querySelector('canvas')
        ).toBeNull();
    });
});
