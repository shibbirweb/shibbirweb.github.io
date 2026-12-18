import type { ComponentType } from 'react';
import SignatureSpotlight from '@/components/og/SignatureSpotlight';

export type OgComponentEntry = {
    // Stable id, used as the card's anchor and React key.
    id: string;
    name: string;
    // Where on the site it used to live.
    formerHome: string;
    description: string;
    // What replaced it, so the archive reads as a history of the site.
    replacedBy: string;
    // When it went live (its pull request merged to master, which deploys)
    // and when it was retired, as YYYY-MM-DD; the card shows the days between.
    liveFrom: string;
    retiredOn: string;
    Component: ComponentType;
};

// Retired designs ("OG" components), kept intact in src/components/og/ and
// shown on the dev-only /studio/og-components page exactly as they once
// shipped. Newest retirement first.
export const ogComponents: OgComponentEntry[] = [
    {
        id: 'footer-signature-spotlight',
        name: 'GitHub activity spotlight wordmark',
        formerHome: 'Footer',
        description:
            'The original footer signature: the name redrawn as a contribution graph of the last 30 days of GitHub activity, one rounded square per cell, resting faintly and brightening under a soft spotlight that follows the pointer.',
        replacedBy: 'The interactive dithered wordmark (SignatureDither).',
        // PR #213 merged the activity graph on 27 September 2026.
        liveFrom: '2026-09-27',
        retiredOn: '2026-12-19',
        Component: SignatureSpotlight,
    },
];
