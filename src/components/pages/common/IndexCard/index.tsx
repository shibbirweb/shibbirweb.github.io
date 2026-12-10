import type { ReactNode } from 'react';
import { indexCardGlow } from '@/components/pages/common/IndexCard/indexCardGlow';
import styles from '@/components/pages/common/IndexCard/IndexCard.module.css';
import SpotlightBorder from '@/components/pages/common/SpotlightBorder';
import { spotlightSurfaceProps } from '@/components/pages/common/spotlightSurface';
import { cn } from '@/utils/cn';

/**
 * The shared "package index" tile surface behind the home page project cards and
 * the /uses cards: a hairline-bordered <li> with a thin ribbon in the card's own
 * hue on its left edge (running the full height on hover), a soft multi-hue
 * aurora that blooms from the top-left corner on hover, and the cursor spotlight
 * (it must sit inside a SpotlightList or ProjectGridList). `index` is the card's
 * page-wide position and only drives its hue. It is the `group/card` that
 * TokenLine's hover wave listens to.
 */
export default function IndexCard({
    index,
    className,
    children,
}: {
    index: number;
    className?: string;
    children: ReactNode;
}) {
    return (
        <li
            {...spotlightSurfaceProps}
            style={indexCardGlow(index)}
            className={cn(
                styles.card,
                'group/card border-foreground/10 hover:border-foreground/25 relative isolate flex flex-col rounded-xl border p-5 transition-colors duration-300',
                className
            )}
        >
            <span
                aria-hidden
                className={styles.ribbon}
            />

            {children}

            <SpotlightBorder className={styles.spotlightBorder} />
        </li>
    );
}
