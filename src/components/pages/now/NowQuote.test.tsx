import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import NowQuote from '@/components/pages/now/NowQuote';

describe('NowQuote', () => {
    it('sets the quote as a blockquote', () => {
        render(<NowQuote quote="Keep going." />);

        expect(screen.getByText('Keep going.').tagName).toBe('BLOCKQUOTE');
    });

    it('takes the 13-column golden share of the row at phi times body size', () => {
        render(<NowQuote quote="Keep going." />);

        const quote = screen.getByText('Keep going.');
        expect(quote).toHaveClass(
            'lg:col-span-13',
            'sm:text-[1.618rem]',
            'leading-[1.618]'
        );
        expect(quote.parentElement).toHaveClass('lg:grid-cols-21');
    });
});
