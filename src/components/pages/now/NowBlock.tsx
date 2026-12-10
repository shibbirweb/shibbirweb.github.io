import TokenLine from '@/components/pages/common/TokenLine';
import type { NowBlockData } from '@/components/pages/now/types';
import BulletList from '@/components/pages/now/BulletList';

/**
 * Renders one content block inside a /now card, the sibling of UsesBlock: tags
 * as the slanted mono tokens the project and /uses cards use, plain lists, or a
 * paragraph.
 */
export default function NowBlock({
    block,
    sectionTitle,
}: {
    block: NowBlockData;
    /** The card's title, naming its tag list for screen readers. */
    sectionTitle: string;
}) {
    switch (block.kind) {
        case 'tags':
            return (
                <TokenLine
                    tokens={block.tags}
                    label={sectionTitle}
                    size="comfortable"
                    className="mt-0"
                />
            );
        case 'list':
            return <BulletList items={block.items} />;
        case 'text':
            return (
                <p className="text-foreground/70 text-sm leading-relaxed">
                    {block.text}
                </p>
            );
    }
}
