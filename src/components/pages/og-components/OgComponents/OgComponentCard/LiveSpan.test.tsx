import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LiveSpan from '@/components/pages/og-components/OgComponents/OgComponentCard/LiveSpan';

describe('LiveSpan', () => {
    it('shows both dates as machine-readable times', () => {
        const { container } = render(
            <LiveSpan
                liveFrom="2026-09-27"
                retiredOn="2026-12-19"
            />
        );

        const times = Array.from(container.querySelectorAll('time'));
        expect(times.map((time) => time.getAttribute('dateTime'))).toEqual([
            '2026-09-27',
            '2026-12-19',
        ]);
        expect(times.map((time) => time.textContent)).toEqual([
            'Sep 27, 2026',
            'Dec 19, 2026',
        ]);
    });

    it('says how many days the component stayed live', () => {
        render(
            <LiveSpan
                liveFrom="2026-09-27"
                retiredOn="2026-12-19"
            />
        );

        expect(screen.getByText('83 days live')).toBeInTheDocument();
    });

    it('leaves the count out when the dates do not make a span', () => {
        render(
            <LiveSpan
                liveFrom="2026-12-19"
                retiredOn="2026-09-27"
            />
        );

        expect(screen.queryByText(/days? live/)).not.toBeInTheDocument();
    });
});
