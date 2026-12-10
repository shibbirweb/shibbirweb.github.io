import type { UsesBlockData } from '@/components/pages/uses/types';
import SpecList from '@/components/pages/uses/SpecList';
import GearList from '@/components/pages/uses/GearList';
import UsesTokenGroup from '@/components/pages/uses/UsesTokenGroup';

export default function UsesBlock({
    block,
    sectionTitle,
}: {
    block: UsesBlockData;
    /** The card's title, naming an unlabelled tag list for screen readers. */
    sectionTitle: string;
}) {
    switch (block.kind) {
        case 'specs':
            return (
                <SpecList
                    label={block.label}
                    specs={block.specs}
                />
            );
        case 'tags':
            return (
                <UsesTokenGroup
                    label={block.label}
                    tags={block.tags}
                    fallbackLabel={sectionTitle}
                />
            );
        case 'gear':
            return <GearList gear={block.gear} />;
        case 'text':
            return (
                <p className="text-foreground/70 text-sm leading-relaxed">
                    {block.text}
                </p>
            );
    }
}
