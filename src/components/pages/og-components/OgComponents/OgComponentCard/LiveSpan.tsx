import { formatDate } from '@/utils/formatDate';
import {
    daysLive,
    formatDaysLive,
} from '@/components/pages/og-components/OgComponents/liveSpan';

/**
 * When an archived component was live, and for how many days: "Live Sep 27,
 * 2026 to Dec 19, 2026" beside an "83 days live" pill.
 */
export default function LiveSpan({
    liveFrom,
    retiredOn,
}: {
    liveFrom: string;
    retiredOn: string;
}) {
    const days = daysLive(liveFrom, retiredOn);

    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <p className="text-foreground/65">
                Live <time dateTime={liveFrom}>{formatDate(liveFrom)}</time> to{' '}
                <time dateTime={retiredOn}>{formatDate(retiredOn)}</time>
            </p>
            {days !== null && (
                <span className="border-foreground/10 bg-foreground/5 rounded-full border px-2.5 py-1 text-xs font-medium tabular-nums">
                    {formatDaysLive(days)} live
                </span>
            )}
        </div>
    );
}
