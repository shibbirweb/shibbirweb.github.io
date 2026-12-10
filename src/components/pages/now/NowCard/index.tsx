import IndexCard from '@/components/pages/common/IndexCard';
import IndexCardMeta from '@/components/pages/common/IndexCardMeta';
import NowCardBody from '@/components/pages/now/NowCard/NowCardBody';
import type { NowSectionData } from '@/components/pages/now/types';

/**
 * A single /now section as a "package index" tile, the sibling of UsesCard: the
 * shared IndexCard surface (hue ribbon, aurora, cursor spotlight), a mono header
 * with the card's number, category and icon, the title, an optional intro, then
 * the content (NowCardBody). The card is only as tall as its content; the last
 * card of a column grows (`last:grow`) so both golden columns end level.
 * `index` is the card's page-wide position and drives its hue and its number.
 */
export default function NowCard({
    section,
    index,
}: {
    section: NowSectionData;
    index: number;
}) {
    return (
        <IndexCard
            index={index}
            className="last:grow"
        >
            <div className="flex items-center justify-between gap-3">
                <IndexCardMeta
                    number={index + 1}
                    category={section.category}
                />
                <section.Icon
                    aria-hidden="true"
                    className="text-foreground/35 group-hover/card:text-foreground/70 size-4 shrink-0 transition-colors duration-300"
                />
            </div>
            <h2 className="mt-2 text-base leading-snug font-bold sm:text-lg">
                {section.title}
            </h2>
            {section.intro && (
                <p className="text-foreground/70 mt-2 text-sm leading-relaxed">
                    {section.intro}
                </p>
            )}
            <NowCardBody section={section} />
        </IndexCard>
    );
}
