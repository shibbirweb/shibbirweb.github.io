import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import RubberName from '@/components/pages/home/HeroArea/HeroName/RubberName';
import { rubberLetterSelector } from '@/components/pages/home/HeroArea/HeroName/hooks/useRubberLetters';

describe('RubberName', () => {
    it('renders the name as the page heading, named as words', () => {
        render(<RubberName name="Shibbir Ahmed" />);

        expect(
            screen.getByRole('heading', { level: 1, name: 'Shibbir Ahmed' })
        ).toBeInTheDocument();
    });

    it('keeps the heading text the plain name, space included', () => {
        render(<RubberName name="Shibbir Ahmed" />);

        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
            /^Shibbir Ahmed$/
        );
    });

    it('makes every letter its own grabbable piece, but not the space', () => {
        render(<RubberName name="Shibbir Ahmed" />);

        const letters = screen
            .getByRole('heading', { level: 1 })
            .querySelectorAll(rubberLetterSelector);

        expect([...letters].map((letter) => letter.textContent)).toEqual([
            ...'ShibbirAhmed',
        ]);
    });

    it('trims the heading to its letters so the title can sit close below', () => {
        render(<RubberName name="Shibbir Ahmed" />);

        expect(screen.getByRole('heading', { level: 1 })).toHaveClass(
            'text-box-trim-trim-both',
            'text-box-edge-cap-alphabetic'
        );
    });
});
