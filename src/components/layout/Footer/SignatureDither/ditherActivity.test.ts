import { describe, expect, it } from 'vitest';
import {
    columnActivity,
    decorativeDayLevels,
    pickDecorativeLevel,
} from '@/components/layout/Footer/SignatureDither/ditherActivity';

describe('columnActivity', () => {
    it('gives the middle of each day its level, oldest on the left', () => {
        // Three days over 30 columns: ten columns each.
        const activity = columnActivity(30, [4, 0, 2]);

        expect(activity[4]).toBe(1);
        expect(activity[14]).toBe(0);
        expect(activity[25]).toBe(0.5);
    });

    it('eases across the border between a busy and a quiet day', () => {
        const activity = columnActivity(30, [0, 4, 0]);

        expect(activity[2]).toBe(0);
        expect(activity[27]).toBe(0);
        for (const border of [9, 10, 19, 20]) {
            expect(activity[border]).toBeGreaterThan(0);
            expect(activity[border]).toBeLessThan(1);
        }
    });

    it('stays within the levels of the neighbouring days', () => {
        columnActivity(90, [1, 3, 2]).forEach((value) => {
            expect(value).toBeGreaterThanOrEqual(0.25);
            expect(value).toBeLessThanOrEqual(0.75);
        });
    });

    it('is empty with no days, and has no columns with no width', () => {
        expect(Array.from(columnActivity(5, []))).toEqual([0, 0, 0, 0, 0]);
        expect(columnActivity(0, [1, 2])).toHaveLength(0);
    });
});

describe('decorativeDayLevels', () => {
    it('gives one GitHub level per day', () => {
        const levels = decorativeDayLevels(30);

        expect(levels).toHaveLength(30);
        levels.forEach((level) => {
            expect(Number.isInteger(level)).toBe(true);
            expect(level).toBeGreaterThanOrEqual(0);
            expect(level).toBeLessThanOrEqual(4);
        });
    });

    it('is the same on every visit', () => {
        expect(decorativeDayLevels(30)).toEqual(decorativeDayLevels(30));
        expect(decorativeDayLevels(30, 7)).not.toEqual(decorativeDayLevels(30));
    });
});

describe('pickDecorativeLevel', () => {
    it('maps the bottom and top of the range to the quietest and busiest', () => {
        expect(pickDecorativeLevel(0)).toBe(0);
        expect(pickDecorativeLevel(0.9999)).toBe(4);
    });
});
