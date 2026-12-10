import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GithubIcon from '@/components/icons/github';
import NowGrid from '@/components/pages/now/NowGrid';
import type { NowColumn, NowSectionData } from '@/components/pages/now/types';

function section(title: string, column: NowColumn): NowSectionData {
    return {
        title,
        category: 'Category',
        column,
        Icon: GithubIcon,
        blocks: [{ kind: 'text', text: `${title} body.` }],
    };
}

// Interleaved on purpose: each card must land in the column it names.
const sections: NowSectionData[] = [
    section('Work', 'major'),
    section('Building', 'minor'),
    section('Learning', 'major'),
    section('Goals', 'minor'),
];

function columnTitles(column: Element) {
    return [...column.querySelectorAll('h2')].map(
        (heading) => heading.textContent
    );
}

describe('NowGrid', () => {
    it('sets the major and minor columns 13:8 on the 21-column grid', () => {
        const { container } = render(<NowGrid sections={sections} />);

        const grid = container.firstElementChild as HTMLElement;
        expect(grid).toHaveClass('grid-cols-1', 'lg:grid-cols-21');
        const [major, minor] = [...grid.children];
        expect(major).toHaveClass('lg:col-span-13');
        expect(minor).toHaveClass('lg:col-span-8');
    });

    it('stacks each card in the column its section names, keeping order', () => {
        const { container } = render(<NowGrid sections={sections} />);

        const [major, minor] = [...container.firstElementChild!.children];
        expect(columnTitles(major)).toEqual(['Work', 'Learning']);
        expect(columnTitles(minor)).toEqual(['Building', 'Goals']);
    });

    it('numbers down the major column first, then the minor one', () => {
        render(<NowGrid sections={sections} />);

        for (const [title, number] of [
            ['Work', '01'],
            ['Learning', '02'],
            ['Building', '03'],
            ['Goals', '04'],
        ]) {
            const card = screen
                .getByRole('heading', { name: title })
                .closest('li') as HTMLElement;
            expect(card).toHaveTextContent(number);
        }
    });
});
