import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GithubIcon from '@/components/icons/github';
import UsesChapter from '@/components/pages/uses/UsesChapter';
import type {
    UsesChapterData,
    UsesSectionData,
} from '@/components/pages/uses/types';

function section(
    title: string,
    size?: UsesSectionData['size']
): UsesSectionData {
    return {
        title,
        category: 'Category',
        Icon: GithubIcon,
        size,
        blocks: [{ kind: 'text', text: `${title} body.` }],
    };
}

const chapter: UsesChapterData = {
    id: 'desk',
    title: 'On the Desk',
    sections: [
        section('Workstation', 'wide'),
        section('Laptop'),
        section('Mice'),
    ],
};

function renderChapter(indexOffset = 0) {
    return render(
        <UsesChapter
            chapter={chapter}
            indexOffset={indexOffset}
        />
    );
}

function cardFor(title: string) {
    return screen
        .getByRole('heading', { level: 3, name: title })
        .closest('li') as HTMLLIElement;
}

describe('UsesChapter', () => {
    it('is a section named by its h2 heading, anchored by its id', () => {
        renderChapter();

        const heading = screen.getByRole('heading', {
            level: 2,
            name: 'On the Desk',
        });
        const region = screen.getByRole('region', { name: 'On the Desk' });
        expect(region).toHaveAttribute('id', 'desk');
        expect(region).toContainElement(heading);
    });

    it('reads out the card count beside the heading', () => {
        renderChapter();

        expect(screen.getByRole('region')).toHaveTextContent('03 cards');
    });

    it('renders one card per section, numbered from 01 in the chapter', () => {
        renderChapter(5);

        expect(
            within(screen.getByRole('region'))
                .getAllByRole('heading', { level: 3 })
                .map((heading) => heading.textContent)
        ).toEqual(['Workstation', 'Laptop', 'Mice']);
        expect(cardFor('Workstation')).toHaveTextContent(/^01/);
        expect(cardFor('Mice')).toHaveTextContent(/^03/);
    });

    it('lays the cards out on the 21-column golden grid', () => {
        renderChapter();

        expect(cardFor('Workstation').parentElement).toHaveClass(
            'lg:grid-cols-21'
        );
        expect(cardFor('Workstation')).toHaveClass('lg:col-span-13');
        expect(cardFor('Laptop')).toHaveClass('lg:col-span-8');
        expect(cardFor('Mice')).toHaveClass('lg:col-span-21');
    });

    it('offsets card hues by the chapter position so colours stay distinct page-wide', () => {
        const { unmount } = renderChapter(0);
        const firstHue =
            cardFor('Workstation').style.getPropertyValue('--glow-a');
        unmount();

        renderChapter(3);
        expect(
            cardFor('Workstation').style.getPropertyValue('--glow-a')
        ).not.toBe(firstHue);
    });
});
