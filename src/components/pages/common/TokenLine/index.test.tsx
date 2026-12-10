import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TokenLine from '@/components/pages/common/TokenLine';

const tech = ['Rust', 'Tauri', 'Svelte'];

function getTags() {
    return within(
        screen.getByRole('list', { name: 'Tech stack' })
    ).getAllByRole('listitem');
}

describe('TokenLine', () => {
    it('is a list named for assistive tech', () => {
        render(<TokenLine tokens={tech} />);

        expect(
            screen.getByRole('list', { name: 'Tech stack' })
        ).toBeInTheDocument();
    });

    it('renders one tag per technology, in order', () => {
        render(<TokenLine tokens={tech} />);

        expect(getTags().map((tag) => tag.textContent)).toEqual(tech);
    });

    it('gives each tag its position so the hover tint can sweep across', () => {
        render(<TokenLine tokens={tech} />);

        expect(
            getTags().map((tag) => tag.style.getPropertyValue('--token-index'))
        ).toEqual(['0', '1', '2']);
    });

    it('puts the label on an inner face so the glow is not clipped', () => {
        render(<TokenLine tokens={tech} />);

        for (const tag of getTags()) {
            const face = tag.firstElementChild;
            expect(face?.tagName).toBe('SPAN');
            expect(face).toHaveTextContent(tag.textContent ?? '');
        }
    });

    it('renders an empty list when there is no tech', () => {
        render(<TokenLine tokens={[]} />);

        expect(
            screen.getByRole('list', { name: 'Tech stack' })
        ).toBeEmptyDOMElement();
    });

    it('links a token that has an official site, opening it in a new tab', () => {
        render(
            <TokenLine
                tokens={[
                    'Rust',
                    { label: 'Tauri', href: 'https://tauri.app' },
                    {
                        label: 'Nibtree',
                        href: 'https://github.com/shibbirweb/nibtree',
                        ariaLabel: 'Nibtree source on GitHub',
                    },
                ]}
            />
        );

        const tauri = screen.getByRole('link', { name: 'Tauri website' });
        expect(tauri).toHaveAttribute('href', 'https://tauri.app');
        expect(tauri).toHaveAttribute('target', '_blank');
        expect(tauri).toHaveAttribute('rel', 'noopener noreferrer');
        expect(
            screen.getByRole('link', { name: 'Nibtree source on GitHub' })
        ).toBeInTheDocument();
        expect(screen.getAllByRole('link')).toHaveLength(2);
        expect(getTags().map((tag) => tag.textContent)).toEqual([
            'Rust',
            'Tauri',
            'Nibtree',
        ]);
    });

    it('wraps a linked face in its link, so the focus ring is not clipped', () => {
        render(
            <TokenLine
                tokens={[{ label: 'Tauri', href: 'https://tauri.app' }]}
            />
        );

        const link = screen.getByRole('link');
        expect(link.parentElement?.tagName).toBe('LI');
        expect(link.firstElementChild?.tagName).toBe('SPAN');
    });

    it('takes its accessible name and extra classes from the caller', () => {
        render(
            <TokenLine
                tokens={tech}
                label="Services"
                className="mt-2"
            />
        );

        expect(screen.getByRole('list', { name: 'Services' })).toHaveClass(
            'mt-2'
        );
    });

    it('marks the comfortable size on the list only when asked', () => {
        const { rerender } = render(<TokenLine tokens={tech} />);
        const compactClasses = screen.getByRole('list').className;

        rerender(
            <TokenLine
                tokens={tech}
                size="comfortable"
            />
        );
        expect(screen.getByRole('list').className).not.toBe(compactClasses);
    });
});
