import NowBlock from '@/components/pages/now/NowBlock';
import type { NowSectionData } from '@/components/pages/now/types';

/**
 * The content side of a /now card: its blocks, then an optional closing outro
 * that follows straight on instead of being pinned to the card's foot.
 */
export default function NowCardBody({ section }: { section: NowSectionData }) {
    return (
        <div className="mt-4 flex flex-col gap-4">
            {section.blocks.map((block, blockIndex) => (
                <NowBlock
                    key={`${block.kind}-${blockIndex}`}
                    block={block}
                    sectionTitle={section.title}
                />
            ))}
            {section.outro && (
                <p className="text-foreground/60 text-sm leading-relaxed italic">
                    {section.outro}
                </p>
            )}
        </div>
    );
}
