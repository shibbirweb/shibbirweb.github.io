import { parseArticleDate } from '@/utils/articleDate';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Whole days a component stayed live, from `liveFrom` to `retiredOn` (both
 * YYYY-MM-DD, read as UTC midnight so the count never shifts with the
 * viewer's zone). Null when a date is missing, malformed, or the retirement
 * comes before the launch.
 */
export function daysLive(liveFrom: string, retiredOn: string): number | null {
    const start = parseArticleDate(liveFrom);
    const end = parseArticleDate(retiredOn);
    if (!start || !end || end < start) {
        return null;
    }
    return Math.round((end.getTime() - start.getTime()) / DAY_MS);
}

/**
 * The day count as a label: "1 day", "83 days".
 */
export function formatDaysLive(days: number): string {
    if (days === 1) {
        return '1 day';
    }
    return `${days} days`;
}
