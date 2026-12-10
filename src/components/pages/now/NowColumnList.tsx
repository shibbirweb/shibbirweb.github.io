import SpotlightList from '@/components/pages/common/SpotlightList';
import NowCard from '@/components/pages/now/NowCard';
import type { NowSectionData } from '@/components/pages/now/types';
import { cn } from '@/utils/cn';

/**
 * One golden column of /now cards, stacked. `firstIndex` is the page-wide
 * position of its first card, so numbers and hues run on from the column
 * before it.
 */
export default function NowColumnList({
    sections,
    firstIndex,
    className,
}: {
    sections: NowSectionData[];
    firstIndex: number;
    className?: string;
}) {
    return (
        <SpotlightList className={cn('flex flex-col gap-4', className)}>
            {sections.map((section, index) => (
                <NowCard
                    key={section.title}
                    section={section}
                    index={firstIndex + index}
                />
            ))}
        </SpotlightList>
    );
}
