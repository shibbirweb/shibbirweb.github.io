import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GithubIcon from '@/components/icons/github';
import NowCardBody from '@/components/pages/now/NowCard/NowCardBody';
import type { NowSectionData } from '@/components/pages/now/types';

const section: NowSectionData = {
    title: 'Home Lab',
    category: 'Self-hosting',
    column: 'major',
    Icon: GithubIcon,
    outro: 'Always tinkering.',
    blocks: [
        { kind: 'tags', tags: ['Proxmox'] },
        { kind: 'text', text: 'A rack in the corner.' },
    ],
};

describe('NowCardBody', () => {
    it('renders the blocks in order, then the outro straight after them', () => {
        const { container } = render(<NowCardBody section={section} />);

        const parts = [...container.firstElementChild!.children].map(
            (part) => part.textContent
        );
        expect(parts).toEqual([
            'Proxmox',
            'A rack in the corner.',
            'Always tinkering.',
        ]);
    });

    it('leaves the outro out when the section has none', () => {
        render(<NowCardBody section={{ ...section, outro: undefined }} />);

        expect(screen.queryByText('Always tinkering.')).not.toBeInTheDocument();
    });
});
