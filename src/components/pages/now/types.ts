import type { ComponentType, SVGProps } from 'react';
import type { TokenData } from '@/components/pages/common/TokenLine/types';

export type NowBlockData =
    | { kind: 'tags'; tags: TokenData[] }
    | { kind: 'list'; items: string[] }
    | { kind: 'text'; text: string };

/**
 * Which of the page's two golden columns a card stacks in (large screens): the
 * `major` one, 13 of 21 columns wide, or the `minor` one, 8 wide.
 */
export type NowColumn = 'major' | 'minor';

export type NowSectionData = {
    title: string;
    /** Short label in the card's mono header, tinted with the card's hue. */
    category: string;
    /** Section icon (an SVG icon component from `@/components/icons`). */
    Icon: ComponentType<SVGProps<SVGSVGElement>>;
    /**
     * The golden column the card stacks in (see NowGrid). Long tag rows wrap
     * less in the major column and short lists read best in the minor one, so
     * splitting them that way keeps the two columns about the same height.
     */
    column: NowColumn;
    intro?: string;
    outro?: string;
    blocks: NowBlockData[];
};
