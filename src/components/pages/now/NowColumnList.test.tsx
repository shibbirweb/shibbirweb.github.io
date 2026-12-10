import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GithubIcon from '@/components/icons/github';
import NowColumnList from '@/components/pages/now/NowColumnList';
import type { NowSectionData } from '@/components/pages/now/types';

const sections: NowSectionData[] = ['Reading', 'Goals'].map((title) => ({
    title,
    category: 'Category',
    column: 'minor',
    Icon: GithubIcon,
    blocks: [{ kind: 'text', text: `${title} body.` }],
}));

describe('NowColumnList', () => {
    it('stacks one card per section in a single list, in order', () => {
        const { container } = render(
            <NowColumnList
                sections={sections}
                firstIndex={0}
            />
        );

        const list = container.firstElementChild as HTMLElement;
        expect(list.tagName).toBe('UL');
        expect(list).toHaveClass('flex', 'flex-col');
        expect(
            screen
                .getAllByRole('heading', { level: 2 })
                .map((heading) => heading.textContent)
        ).toEqual(['Reading', 'Goals']);
    });

    it('numbers its cards on from the column before it', () => {
        render(
            <NowColumnList
                sections={sections}
                firstIndex={4}
            />
        );

        expect(screen.getByText('05')).toBeInTheDocument();
        expect(screen.getByText('06')).toBeInTheDocument();
    });

    it('adds the classes the caller passes', () => {
        const { container } = render(
            <NowColumnList
                sections={sections}
                firstIndex={0}
                className="lg:col-span-8"
            />
        );

        expect(container.firstElementChild).toHaveClass('lg:col-span-8');
    });
});
