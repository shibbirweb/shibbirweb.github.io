import IndexCard from '@/components/pages/common/IndexCard';
import IndexCardMeta from '@/components/pages/common/IndexCardMeta';
import type { UsesCardPlacement } from '@/components/pages/uses/chapterLayout';
import type { UsesSectionData } from '@/components/pages/uses/types';
import UsesBlock from '@/components/pages/uses/UsesBlock';
import { blockSpanClassName } from '@/components/pages/uses/usesBlockLayout';

/**
 * Column spans in the chapter's 21-column grid (large screens); Fibonacci
 * numbers, so a major and minor card side by side split in the golden ratio.
 */
const placementClassNames: Record<UsesCardPlacement, string> = {
    major: 'lg:col-span-13',
    minor: 'lg:col-span-8',
    third: 'lg:col-span-7',
    full: 'lg:col-span-21',
};

/**
 * A single /uses section as a home page style "package index" tile: the shared
 * IndexCard surface (hue ribbon, aurora, cursor spotlight), a mono header with
 * the card's number in its chapter and its category, the section icon, the
 * title, an optional intro, then the content blocks (tags that name a tool link
 * straight to its site). The blocks sit in a grid
 * sized by the card's own width (a container query), so a wide or full card
 * packs its tag rows into two or three columns while a compact card stacks
 * them. `placement` (from chapterPlacements) sets its share of the row.
 * `index` is the card's page-wide position and only drives its hue; `number`
 * counts within the chapter.
 */
export default function UsesCard({
    section,
    placement,
    index,
    number,
}: {
    section: UsesSectionData;
    placement: UsesCardPlacement;
    index: number;
    number: number;
}) {
    return (
        <IndexCard
            index={index}
            className={placementClassNames[placement]}
        >
            <div className="flex items-center justify-between gap-3">
                <IndexCardMeta
                    number={number}
                    category={section.category}
                />
                <section.Icon
                    aria-hidden="true"
                    className="text-foreground/35 group-hover/card:text-foreground/70 size-4 shrink-0 transition-colors duration-300"
                />
            </div>
            <h3 className="mt-2 text-base leading-snug font-bold sm:text-lg">
                {section.title}
            </h3>
            {section.intro && (
                <p className="text-foreground/70 mt-2 text-sm leading-relaxed">
                    {section.intro}
                </p>
            )}

            <div className="@container mt-4 grow">
                <div className="grid grid-cols-1 content-start gap-x-8 gap-y-4 @lg:grid-cols-2 @3xl:grid-cols-3">
                    {section.blocks.map((block, blockIndex) => (
                        <div
                            key={`${block.kind}-${blockIndex}`}
                            className={blockSpanClassName(
                                section.blocks,
                                blockIndex
                            )}
                        >
                            <UsesBlock
                                block={block}
                                sectionTitle={section.title}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </IndexCard>
    );
}
