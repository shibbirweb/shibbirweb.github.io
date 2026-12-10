import LastUpdatedBadge from '@/components/pages/common/LastUpdatedBadge';
import PageTopBar from '@/components/pages/common/PageTopBar';
import UsesChapter from '@/components/pages/uses/UsesChapter';
import { usesChapters, usesIntro, usesLastUpdated } from '@/app/uses/contents';
import { siteName } from '@/config/constants';
import { buildPageMetadata } from '@/utils/pageMetadata';

const description = `The gear, software, developer tools, and home-lab setup ${siteName} uses day to day for software development, AI, and self-hosting.`;

export const metadata = buildPageMetadata({
    title: 'Uses',
    description,
    path: '/uses',
});

// Each chapter's first card index, so card hues stay distinct page-wide.
const chapterIndexOffsets = usesChapters.map((_, chapterIndex) =>
    usesChapters
        .slice(0, chapterIndex)
        .reduce((total, chapter) => total + chapter.sections.length, 0)
);

export default function UsesPage() {
    return (
        <main
            id="main"
            className="container mx-auto px-4 py-20 sm:py-28"
        >
            <PageTopBar
                title="Uses"
                description={usesIntro}
                action={<LastUpdatedBadge label={usesLastUpdated} />}
            />

            <div className="mt-8 flex flex-col gap-12">
                {usesChapters.map((chapter, chapterIndex) => (
                    <UsesChapter
                        key={chapter.id}
                        chapter={chapter}
                        indexOffset={chapterIndexOffsets[chapterIndex]}
                    />
                ))}
            </div>
        </main>
    );
}
