import IndexGroupHeading from '@/components/pages/common/IndexGroupHeading';
import SpotlightList from '@/components/pages/common/SpotlightList';
import { chapterPlacements } from '@/components/pages/uses/chapterLayout';
import type { UsesChapterData } from '@/components/pages/uses/types';
import UsesCard from '@/components/pages/uses/UsesCard';

/**
 * One chapter of the /uses page, set like a home page project group: an index
 * divider heading with the card count, then the cards. Below lg they stack in
 * one column; from lg up they sit in a 21-column grid laid out by
 * chapterPlacements, where a wide card and its partner split 13:8 (the golden
 * ratio) and compact cards share rows of three. `indexOffset` keeps card hues
 * distinct across chapters, while the shown numbers restart at 01.
 */
export default function UsesChapter({
    chapter,
    indexOffset,
}: {
    chapter: UsesChapterData;
    indexOffset: number;
}) {
    const headingId = `${chapter.id}-heading`;
    const placements = chapterPlacements(chapter.sections);

    return (
        <section
            id={chapter.id}
            aria-labelledby={headingId}
            className="scroll-mt-24 space-y-4"
        >
            <IndexGroupHeading
                title={chapter.title}
                count={chapter.sections.length}
                headingLevel="h2"
                headingId={headingId}
                itemLabel="cards"
            />
            <SpotlightList className="grid grid-cols-1 gap-4 lg:grid-cols-21">
                {chapter.sections.map((section, index) => (
                    <UsesCard
                        key={section.title}
                        section={section}
                        placement={placements[index]}
                        index={indexOffset + index}
                        number={index + 1}
                    />
                ))}
            </SpotlightList>
        </section>
    );
}
