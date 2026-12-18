// Pure helpers that turn the maintainer's GitHub contribution calendar into
// day levels for the footer signature: validating the proxy's response and
// packing it for the localStorage cache.

// GitHub's calendar levels run 0 (no contributions) to 4 (the busiest days).
export const ACTIVITY_LEVEL_COUNT = 5;

export type CachedGithubActivity = {
    savedAt: number;
    levels: number[];
};

function isActivityLevel(level: unknown): level is number {
    return (
        Number.isInteger(level) &&
        (level as number) >= 0 &&
        (level as number) < ACTIVITY_LEVEL_COUNT
    );
}

/**
 * Reads the proxy's `{ contributions: [{ date, level }] }` response into one
 * level per day, oldest first, skipping any day after `lastDate` (YYYY-MM-DD)
 * when given. Returns null for anything malformed, so a bad or changed
 * response falls back to the decorative graph instead of throwing.
 */
export function parseContributionLevels(
    response: unknown,
    lastDate?: string
): number[] | null {
    const contributions =
        (response as { contributions?: unknown } | null)?.contributions ?? [];
    if (!Array.isArray(contributions) || contributions.length === 0) {
        return null;
    }
    const days = contributions.map((day) => ({
        date: String((day as { date?: unknown } | null)?.date ?? ''),
        level: (day as { level?: unknown } | null)?.level ?? null,
    }));
    if (!days.every((day) => isActivityLevel(day.level))) {
        return null;
    }
    days.sort((first, second) => first.date.localeCompare(second.date));
    return days
        .filter((day) => !lastDate || day.date <= lastDate)
        .map((day) => day.level as number);
}

/**
 * The newest `dayCount` levels (the end of the oldest-first list).
 */
export function keepRecentDays(levels: number[], dayCount: number): number[] {
    return levels.slice(-dayCount);
}

/**
 * A date as YYYY-MM-DD in local time, the format the proxy uses.
 */
export function toLocalIsoDate(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * Packs the levels as a digit string ("0012…"), one character per day.
 */
export function encodeCachedActivity(
    levels: number[],
    savedAt: number
): string {
    return JSON.stringify({ savedAt, levels: levels.join('') });
}

/**
 * The inverse of encodeCachedActivity; null for a missing or corrupt entry.
 */
export function decodeCachedActivity(
    raw: string | null
): CachedGithubActivity | null {
    if (!raw) {
        return null;
    }
    try {
        const parsed = JSON.parse(raw) as {
            savedAt?: unknown;
            levels?: unknown;
        };
        const savedAt = parsed?.savedAt ?? null;
        const packedLevels = parsed?.levels ?? null;
        if (typeof savedAt !== 'number' || typeof packedLevels !== 'string') {
            return null;
        }
        const levels = packedLevels.split('').map(Number);
        if (levels.length === 0 || !levels.every(isActivityLevel)) {
            return null;
        }
        return { savedAt, levels };
    } catch {
        return null;
    }
}

/**
 * Whether a cache entry saved at `savedAt` is still within `maxAgeMs`. A time
 * stamp from the future (a changed clock) counts as stale.
 */
export function isActivityFresh(
    savedAt: number,
    now: number,
    maxAgeMs: number
): boolean {
    return savedAt <= now && now - savedAt < maxAgeMs;
}
