import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TerminalLink from '@/components/layout/MiniTerminal/TerminalWindow/TerminalLink';

describe('TerminalLink', () => {
    it('keeps site paths in the same tab', () => {
        render(
            <TerminalLink
                text="Uses"
                href="/uses"
            />
        );
        const link = screen.getByRole('link', { name: 'Uses' });

        expect(link).toHaveAttribute('href', '/uses');
        expect(link).not.toHaveAttribute('target');
    });

    it('opens mailto links in place', () => {
        render(
            <TerminalLink
                text="me@example.com"
                href="mailto:me@example.com"
            />
        );

        expect(
            screen.getByRole('link', { name: 'me@example.com' })
        ).not.toHaveAttribute('target');
    });

    it('opens off-site links in a new tab', () => {
        render(
            <TerminalLink
                text="GitHub"
                href="https://github.com"
            />
        );
        const link = screen.getByRole('link', { name: 'GitHub' });

        expect(link).toHaveAttribute('target', '_blank');
        expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
});
