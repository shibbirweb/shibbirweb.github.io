import type { Metadata } from 'next';
import OgComponents from '@/components/pages/og-components/OgComponents';

// Dev-only route: the .dev.tsx extension is recognized as a page only in dev
// (see pageExtensions in next.config.ts), so this never enters the export build.
export const metadata: Metadata = {
    title: 'OG Components',
    robots: { index: false, follow: false },
};

export default function OgComponentsPage() {
    return <OgComponents />;
}
