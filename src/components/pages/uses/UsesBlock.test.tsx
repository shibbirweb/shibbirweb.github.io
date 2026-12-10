import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import UsesBlock from '@/components/pages/uses/UsesBlock';
import type { UsesBlockData } from '@/components/pages/uses/types';

function renderBlock(block: UsesBlockData, sectionTitle = 'Workstation') {
    return render(
        <UsesBlock
            block={block}
            sectionTitle={sectionTitle}
        />
    );
}

describe('UsesBlock', () => {
    it('renders a specs block as a labelled definition list', () => {
        const { container } = renderBlock({
            kind: 'specs',
            label: 'Tower',
            specs: [
                { label: 'CPU', value: '8-core AMD Ryzen' },
                { label: 'Memory', value: '32GB DDR5' },
            ],
        });

        expect(
            screen.getByRole('heading', { level: 4, name: 'Tower' })
        ).toBeInTheDocument();
        const terms = Array.from(container.querySelectorAll('dt')).map(
            (term) => term.textContent
        );
        const values = Array.from(container.querySelectorAll('dd')).map(
            (value) => value.textContent
        );
        expect(terms).toEqual(['CPU', 'Memory']);
        expect(values).toEqual(['8-core AMD Ryzen', '32GB DDR5']);
    });

    it('omits the spec heading when there is no label', () => {
        renderBlock({
            kind: 'specs',
            specs: [{ label: 'CPU', value: '8-core AMD Ryzen' }],
        });

        expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    });

    it('links a spec value that has an official site', () => {
        renderBlock({
            kind: 'specs',
            specs: [
                {
                    label: 'Hypervisor',
                    value: 'Proxmox VE',
                    href: 'https://www.proxmox.com',
                },
            ],
        });

        const link = screen.getByRole('link', { name: 'Proxmox VE website' });
        expect(link).toHaveAttribute('href', 'https://www.proxmox.com');
        expect(link).toHaveAttribute('target', '_blank');
    });

    it('renders a tags block as a list named by its label', () => {
        renderBlock({ kind: 'tags', label: 'Editor', tags: ['VS Code'] });

        expect(
            screen.getByRole('heading', { level: 4, name: 'Editor' })
        ).toBeInTheDocument();
        expect(
            within(screen.getByRole('list', { name: 'Editor' })).getByRole(
                'listitem'
            )
        ).toHaveTextContent('VS Code');
    });

    it('names an unlabelled tag list after its card', () => {
        renderBlock({ kind: 'tags', tags: ['Linux'] }, 'Infrastructure');

        expect(
            screen.getByRole('list', { name: 'Infrastructure' })
        ).toBeInTheDocument();
        expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    });

    it('links the tags that have an official site and leaves the rest plain', () => {
        renderBlock({
            kind: 'tags',
            label: 'Services',
            tags: [
                { label: 'Docker', href: 'https://www.docker.com' },
                'Reverse Proxy',
            ],
        });

        expect(
            screen.getByRole('link', { name: 'Docker website' })
        ).toHaveAttribute('href', 'https://www.docker.com');
        expect(screen.getAllByRole('link')).toHaveLength(1);
        expect(screen.getByText('Reverse Proxy')).toBeInTheDocument();
    });

    it('renders a gear block with each item name and note', () => {
        renderBlock({
            kind: 'gear',
            gear: [
                { name: 'Keyboard', description: 'Quiet switches.' },
                { name: 'Mouse', description: 'Light and wired.' },
            ],
        });

        const items = screen.getAllByRole('listitem');
        expect(items).toHaveLength(2);
        expect(
            within(items[0]).getByRole('heading', {
                level: 4,
                name: 'Keyboard',
            })
        ).toBeInTheDocument();
        expect(
            within(items[0]).getByText('Quiet switches.')
        ).toBeInTheDocument();
    });

    it('renders a text block as a paragraph', () => {
        renderBlock({ kind: 'text', text: 'Nothing fancy.' });

        expect(screen.getByText('Nothing fancy.').tagName).toBe('P');
    });
});
