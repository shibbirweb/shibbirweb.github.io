import OgComponentCard from '@/components/pages/og-components/OgComponents/OgComponentCard';
import OgComponentsHeader from '@/components/pages/og-components/OgComponents/OgComponentsHeader';
import { ogComponents } from '@/components/pages/og-components/OgComponents/contents';

/**
 * The dev-only archive of retired designs: one card per OG component, each
 * rendering the original, untouched component live.
 */
export default function OgComponents() {
    return (
        <main
            id="main"
            className="mx-auto w-full max-w-[112rem] px-4 py-24 sm:px-6 lg:px-8"
        >
            <OgComponentsHeader />
            <div className="flex flex-col gap-10">
                {ogComponents.map((entry) => (
                    <OgComponentCard
                        key={entry.id}
                        entry={entry}
                    />
                ))}
            </div>
        </main>
    );
}
