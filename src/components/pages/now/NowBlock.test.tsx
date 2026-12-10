import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import NowBlock from '@/components/pages/now/NowBlock';

describe('NowBlock', () => {
    it('renders a tags block as a tag list named after its card', () => {
        render(
            <NowBlock
                block={{ kind: 'tags', tags: ['Rust', 'Go'] }}
                sectionTitle="Learning"
            />
        );

        const list = screen.getByRole('list', { name: 'Learning' });
        const tags = [...list.querySelectorAll('li')].map(
            (tag) => tag.textContent
        );
        expect(tags).toEqual(['Rust', 'Go']);
    });

    it('links a tag that names a site', () => {
        render(
            <NowBlock
                block={{
                    kind: 'tags',
                    tags: [{ label: 'Docker', href: 'https://www.docker.com' }],
                }}
                sectionTitle="Home Lab"
            />
        );

        expect(
            screen.getByRole('link', { name: 'Docker website' })
        ).toHaveAttribute('href', 'https://www.docker.com');
    });

    it('renders a list block as rows on a rule in the card hue', () => {
        render(
            <NowBlock
                block={{ kind: 'list', items: ['Ship v2', 'Read more'] }}
                sectionTitle="Goals"
            />
        );

        const rows = screen.getAllByRole('listitem');
        expect(rows.map((row) => row.textContent)).toEqual([
            'Ship v2',
            'Read more',
        ]);
        expect(rows[0]).toHaveClass('border-l-2');
        expect(rows[0].style.borderColor).toContain('--glow-a');
    });

    it('renders a text block as a paragraph', () => {
        render(
            <NowBlock
                block={{ kind: 'text', text: 'Mostly heads down.' }}
                sectionTitle="Work"
            />
        );

        expect(screen.getByText('Mostly heads down.').tagName).toBe('P');
    });
});
