import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import OgComponentCard from '@/components/pages/og-components/OgComponents/OgComponentCard';
import type { OgComponentEntry } from '@/components/pages/og-components/OgComponents/contents';

const entry: OgComponentEntry = {
    id: 'sample-widget',
    name: 'Sample widget',
    formerHome: 'Hero',
    description: 'A widget that once lived in the hero.',
    replacedBy: 'A better widget.',
    liveFrom: '2026-01-01',
    retiredOn: '2026-01-31',
    Component: () => <p>Original widget</p>,
};

describe('OgComponentCard', () => {
    it('is a labelled section anchored by the entry id', () => {
        render(<OgComponentCard entry={entry} />);

        const section = screen.getByRole('region', { name: 'Sample widget' });
        expect(section).toHaveAttribute('id', 'sample-widget');
    });

    it('says where the component lived and what replaced it', () => {
        render(<OgComponentCard entry={entry} />);

        expect(screen.getByText('Hero')).toBeInTheDocument();
        expect(
            screen.getByText('A widget that once lived in the hero.')
        ).toBeInTheDocument();
        expect(
            screen.getByText('Replaced by: A better widget.')
        ).toBeInTheDocument();
    });

    it('says when it was live and for how many days', () => {
        render(<OgComponentCard entry={entry} />);

        expect(screen.getByText('30 days live')).toBeInTheDocument();
        expect(screen.getByText('Jan 1, 2026')).toBeInTheDocument();
        expect(screen.getByText('Jan 31, 2026')).toBeInTheDocument();
    });

    it('renders the original component live', () => {
        render(<OgComponentCard entry={entry} />);

        expect(screen.getByText('Original widget')).toBeInTheDocument();
    });
});
