import { monoTextClassName } from '@/components/pages/common/monoText';
import { cn } from '@/utils/cn';

/**
 * A group heading set like an index divider: the title, a hairline that fills
 * the row, and the group's item count in mono. Used by the home page project
 * groups (h3, under the section's h2) and the /uses chapters (h2, under the
 * page's h1). `itemLabel` is the noun read out after the count.
 */
export default function IndexGroupHeading({
    title,
    count,
    headingLevel = 'h3',
    headingId,
    itemLabel = 'projects',
}: {
    title: string;
    count: number;
    headingLevel?: 'h2' | 'h3';
    headingId?: string;
    itemLabel?: string;
}) {
    const Heading = headingLevel;

    return (
        <div className="flex items-center gap-4">
            <Heading
                id={headingId}
                className="text-foreground/70 text-sm font-bold tracking-wider uppercase"
            >
                {title}
            </Heading>
            <span
                aria-hidden
                className="bg-foreground/10 h-px grow"
            />
            <span
                className={cn(monoTextClassName, 'text-foreground/65 text-xs')}
            >
                {String(count).padStart(2, '0')}
                <span className="sr-only"> {itemLabel}</span>
            </span>
        </div>
    );
}
