import type { ComponentType, SVGProps } from 'react';
import type { TokenData } from '@/components/pages/common/TokenLine/types';

/** One spec row; `href` links the value out to its official site. */
export type UsesSpecData = { label: string; value: string; href?: string };

export type UsesBlockData =
    | {
          kind: 'specs';
          label?: string;
          specs: UsesSpecData[];
      }
    /** Tags may link out to the tool's official site (see TokenData). */
    | { kind: 'tags'; label?: string; tags: TokenData[] }
    | { kind: 'gear'; gear: { name: string; description: string }[] }
    | { kind: 'text'; text: string };

/**
 * How much of its row a card asks for. `wide` takes the major share of a golden
 * pair with the compact card after it, and `full` the whole row (see
 * chapterLayout); inside either, the card's blocks flow into columns of their
 * own (see usesBlockLayout). Left undefined for a compact card.
 */
export type UsesCardSize = 'wide' | 'full';

export type UsesSectionData = {
    title: string;
    /** Short label in the card's mono header, tinted with the card's hue. */
    category: string;
    /** Section icon (an SVG icon component from `@/components/icons`). */
    Icon: ComponentType<SVGProps<SVGSVGElement>>;
    intro?: string;
    size?: UsesCardSize;
    blocks: UsesBlockData[];
};

/** A titled group of /uses cards, set like a home page project group. */
export type UsesChapterData = {
    /** Anchor id for the chapter's section. */
    id: string;
    title: string;
    sections: UsesSectionData[];
};
