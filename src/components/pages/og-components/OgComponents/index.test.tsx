import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import OgComponents from '@/components/pages/og-components/OgComponents';
import { ogComponents } from '@/components/pages/og-components/OgComponents/contents';

// The archived components draw on canvas, which jsdom lacks; a stand-in shows
// that the page renders whatever the entry points at.
vi.mock('@/components/og/SignatureSpotlight', () => ({
    default: () => <div data-testid="og-signature-spotlight" />,
}));

describe('OgComponents', () => {
    it('titles the page as a development-only studio tool', () => {
        render(<OgComponents />);

        expect(
            screen.getByRole('heading', { level: 1, name: 'OG Components' })
        ).toBeInTheDocument();
        expect(screen.getByText('Development only')).toBeInTheDocument();
    });

    it('renders one card per archived component, with the original inside', () => {
        render(<OgComponents />);

        expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(
            ogComponents.length
        );
        expect(
            screen.getByTestId('og-signature-spotlight')
        ).toBeInTheDocument();
    });
});
