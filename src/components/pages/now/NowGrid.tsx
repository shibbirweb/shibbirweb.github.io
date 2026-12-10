import NowColumnList from '@/components/pages/now/NowColumnList';
import type { NowSectionData } from '@/components/pages/now/types';

/**
 * The /now snapshot as two golden columns: from lg up the page is 21 columns,
 * the major column takes 13 and the minor 8 (Fibonacci numbers, so 13:8 is
 * about phi). Each card is only as tall as its content and stacks in the
 * column its section names, so no card carries space a row partner forced on
 * it; the columns stretch to the same height and their last cards grow to
 * meet. Below lg the columns stack, major first.
 */
export default function NowGrid({ sections }: { sections: NowSectionData[] }) {
    const majorSections = sections.filter(
        (section) => section.column === 'major'
    );
    const minorSections = sections.filter(
        (section) => section.column === 'minor'
    );

    return (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-21">
            <NowColumnList
                sections={majorSections}
                firstIndex={0}
                className="lg:col-span-13"
            />
            <NowColumnList
                sections={minorSections}
                firstIndex={majorSections.length}
                className="lg:col-span-8"
            />
        </div>
    );
}
