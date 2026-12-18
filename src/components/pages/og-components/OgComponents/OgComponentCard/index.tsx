import { cn } from '@/utils/cn';
import LiveSpan from '@/components/pages/og-components/OgComponents/OgComponentCard/LiveSpan';
import type { OgComponentEntry } from '@/components/pages/og-components/OgComponents/contents';
import styles from '@/components/pages/og-components/OgComponents/OgComponentCard/OgComponentCard.module.css';

/**
 * One retired component: its name, where it lived, when and for how many days
 * it was live, and what replaced it, above a stage that renders the original
 * component live.
 */
export default function OgComponentCard({
    entry,
}: {
    entry: OgComponentEntry;
}) {
    const {
        id,
        name,
        formerHome,
        description,
        replacedBy,
        liveFrom,
        retiredOn,
        Component,
    } = entry;
    const headingId = `${id}-heading`;

    return (
        <section
            id={id}
            aria-labelledby={headingId}
            className={cn(
                styles.card,
                'border-foreground/10 relative isolate overflow-hidden rounded-2xl border'
            )}
        >
            <div className="relative z-10 flex flex-col gap-2 px-6 pt-6">
                <p className="text-foreground/50 text-xs font-semibold tracking-[0.2em] uppercase">
                    {formerHome}
                </p>
                <h2
                    id={headingId}
                    className="text-xl font-semibold tracking-tight sm:text-2xl"
                >
                    {name}
                </h2>
                <LiveSpan
                    liveFrom={liveFrom}
                    retiredOn={retiredOn}
                />
                <p className="text-foreground/65 max-w-3xl text-sm">
                    {description}
                </p>
                <p className="text-foreground/50 text-sm">
                    Replaced by: {replacedBy}
                </p>
            </div>
            <div className="relative z-10 px-4 pt-8 pb-2">
                <Component />
            </div>
        </section>
    );
}
