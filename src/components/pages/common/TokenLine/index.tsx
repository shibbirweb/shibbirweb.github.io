import styles from '@/components/pages/common/TokenLine/TokenLine.module.css';
import TokenContent from '@/components/pages/common/TokenLine/TokenContent';
import {
    tokenLabel,
    type TokenData,
} from '@/components/pages/common/TokenLine/types';
import { monoTextClassName } from '@/components/pages/common/monoText';
import { cn } from '@/utils/cn';
import type { CSSProperties } from 'react';

/**
 * A row of slanted mono tags (a project's stack on the home page, a /uses card's
 * tools). They rest neutral and, when the card (the `group/card` around them)
 * is hovered, take on the card's own hue one after another, left to right; each
 * tag's position feeds the stagger. Hovering a single tag blooms the card-hue
 * glow around and inside it. The slanted face is an inner span so the glow on
 * the <li> is not clipped away. A token may link out (see TokenData); `size`
 * "comfortable" gives every tag a 24px minimum height, so linked tags meet the
 * WCAG 2.2 target size and plain tags in the same row line up with them.
 */
export default function TokenLine({
    tokens,
    label = 'Tech stack',
    size = 'compact',
    className,
}: {
    tokens: TokenData[];
    /** Accessible name for the list. */
    label?: string;
    size?: 'compact' | 'comfortable';
    className?: string;
}) {
    return (
        <ul
            aria-label={label}
            className={cn(
                monoTextClassName,
                'mt-3 flex flex-wrap gap-x-1 gap-y-1.5 text-[11px]',
                size === 'comfortable' && styles.comfortable,
                className
            )}
        >
            {tokens.map((token, index) => (
                <li
                    key={tokenLabel(token)}
                    style={{ '--token-index': index } as CSSProperties}
                    className={cn(
                        styles.token,
                        'text-foreground/80 group-hover/card:text-foreground group-hover/card:[--token-tint:16%]'
                    )}
                >
                    <TokenContent token={token} />
                </li>
            ))}
        </ul>
    );
}
