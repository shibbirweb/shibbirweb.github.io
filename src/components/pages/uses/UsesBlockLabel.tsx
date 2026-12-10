import type { ReactNode } from 'react';

/**
 * The sub-heading over a block inside a /uses card ("Tower", "Services"). Set
 * in the sans face, in sentence case and semibold, so it reads one level above
 * the muted mono field labels it introduces ("CPU", "MEMORY") and stays
 * distinct from the card's coloured mono category.
 */
export default function UsesBlockLabel({ children }: { children: ReactNode }) {
    return (
        <h4 className="text-foreground/85 mb-1 text-[0.8125rem] font-semibold">
            {children}
        </h4>
    );
}
