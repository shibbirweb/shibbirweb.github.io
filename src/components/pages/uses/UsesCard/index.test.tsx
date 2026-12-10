import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GithubIcon from '@/components/icons/github';
import type { UsesCardPlacement } from '@/components/pages/uses/chapterLayout';
import UsesCard from '@/components/pages/uses/UsesCard';
import type { UsesSectionData } from '@/components/pages/uses/types';

const section: UsesSectionData = {
    title: 'Workstation',
    category: 'Daily driver',
    Icon: GithubIcon,
    intro: 'Where the work happens.',
    blocks: [{ kind: 'text', text: 'One tower.' }],
};

function renderCard({
    cardSection = section,
    placement = 'third',
    index = 0,
    number = 1,
}: {
    cardSection?: UsesSectionData;
    placement?: UsesCardPlacement;
    index?: number;
    number?: number;
} = {}) {
    return render(
        <ul>
            <UsesCard
                section={cardSection}
                placement={placement}
                index={index}
                number={number}
            />
        </ul>
    );
}

function getCard() {
    return screen
        .getByRole('heading', { name: section.title })
        .closest('li') as HTMLLIElement;
}

describe('UsesCard', () => {
    it('shows the category, title, intro, and blocks', () => {
        renderCard();

        expect(
            screen.getByRole('heading', { level: 3, name: 'Workstation' })
        ).toBeInTheDocument();
        expect(screen.getByText('Daily driver')).toBeInTheDocument();
        expect(screen.getByText('Where the work happens.')).toBeInTheDocument();
        expect(screen.getByText('One tower.')).toBeInTheDocument();
    });

    it('shows its number in the chapter zero-padded, apart from the index that sets its hue', () => {
        renderCard({ index: 9, number: 2 });

        expect(getCard()).toHaveTextContent(/^02/);
    });

    it('takes its column share of the golden grid from its placement', () => {
        const spans: Record<UsesCardPlacement, string> = {
            major: 'lg:col-span-13',
            minor: 'lg:col-span-8',
            third: 'lg:col-span-7',
            full: 'lg:col-span-21',
        };

        for (const [placement, span] of Object.entries(spans)) {
            const { unmount } = renderCard({
                placement: placement as UsesCardPlacement,
            });
            expect(getCard()).toHaveClass(span);
            unmount();
        }
    });

    it('spans a spec sheet across the whole block grid but lets paired tag rows share it', () => {
        renderCard({
            cardSection: {
                ...section,
                blocks: [
                    {
                        kind: 'specs',
                        specs: [{ label: 'CPU', value: '8-core' }],
                    },
                    { kind: 'tags', label: 'Editor', tags: ['VS Code'] },
                    { kind: 'tags', label: 'Terminal', tags: ['WSL'] },
                ],
            },
        });

        const card = getCard();
        expect(
            card.querySelector('dl')?.parentElement?.parentElement
        ).toHaveClass('col-span-full');
        const editorBlock = within(card)
            .getByRole('list', { name: 'Editor' })
            .closest('div')?.parentElement;
        expect(editorBlock).not.toHaveClass('col-span-full');
    });

    it('is a spotlight surface with the hue ribbon', () => {
        renderCard();

        const card = getCard();
        expect(card).toHaveAttribute('data-spotlight-surface', 'true');
        expect(card.style.getPropertyValue('--glow-a')).toMatch(/^oklch\(/);
    });
});
