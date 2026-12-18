import { describe, expect, it } from 'vitest';
import {
    decodeCachedActivity,
    encodeCachedActivity,
    isActivityFresh,
    keepRecentDays,
    parseContributionLevels,
    toLocalIsoDate,
} from '@/components/layout/Footer/SignatureDither/githubActivity';

describe('parseContributionLevels', () => {
    it('returns one level per day, oldest first', () => {
        expect(
            parseContributionLevels({
                total: { lastYear: 5 },
                contributions: [
                    { date: '2026-01-03', count: 4, level: 2 },
                    { date: '2026-01-01', count: 0, level: 0 },
                    { date: '2026-01-02', count: 9, level: 4 },
                ],
            })
        ).toEqual([0, 4, 2]);
    });

    it('rejects missing, empty or malformed responses', () => {
        expect(parseContributionLevels(null)).toBeNull();
        expect(parseContributionLevels({})).toBeNull();
        expect(parseContributionLevels({ contributions: [] })).toBeNull();
        expect(parseContributionLevels({ contributions: 'nope' })).toBeNull();
        expect(
            parseContributionLevels({
                contributions: [{ date: '2026-01-01', level: 7 }],
            })
        ).toBeNull();
        expect(
            parseContributionLevels({
                contributions: [{ date: '2026-01-01' }],
            })
        ).toBeNull();
    });
});

describe('cached activity', () => {
    it('round-trips through encode and decode', () => {
        const raw = encodeCachedActivity([0, 1, 4, 2], 1234);
        expect(decodeCachedActivity(raw)).toEqual({
            savedAt: 1234,
            levels: [0, 1, 4, 2],
        });
    });

    it('packs the levels as a short digit string', () => {
        expect(encodeCachedActivity([0, 1, 4], 1)).toBe(
            '{"savedAt":1,"levels":"014"}'
        );
    });

    it('ignores missing or corrupt entries', () => {
        expect(decodeCachedActivity(null)).toBeNull();
        expect(decodeCachedActivity('not json')).toBeNull();
        expect(
            decodeCachedActivity('{"savedAt":"1","levels":"01"}')
        ).toBeNull();
        expect(decodeCachedActivity('{"savedAt":1,"levels":"09"}')).toBeNull();
        expect(decodeCachedActivity('{"savedAt":1,"levels":""}')).toBeNull();
    });
});

describe('isActivityFresh', () => {
    const fourHours = 4 * 60 * 60 * 1000;

    it('is fresh inside the max age and stale after it', () => {
        expect(isActivityFresh(0, fourHours - 1, fourHours)).toBe(true);
        expect(isActivityFresh(0, fourHours, fourHours)).toBe(false);
    });

    it('treats a time stamp from the future as stale', () => {
        expect(isActivityFresh(10, 5, fourHours)).toBe(false);
    });
});

describe('recent days', () => {
    it('skips days after the last date', () => {
        expect(
            parseContributionLevels(
                {
                    contributions: [
                        { date: '2026-01-01', level: 1 },
                        { date: '2026-01-02', level: 2 },
                        { date: '2026-01-03', level: 3 },
                    ],
                },
                '2026-01-02'
            )
        ).toEqual([1, 2]);
    });

    it('keeps only the newest days', () => {
        expect(keepRecentDays([0, 1, 2, 3, 4], 3)).toEqual([2, 3, 4]);
        expect(keepRecentDays([1, 2], 30)).toEqual([1, 2]);
    });

    it('formats a local date the way the proxy does', () => {
        expect(toLocalIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
    });
});
