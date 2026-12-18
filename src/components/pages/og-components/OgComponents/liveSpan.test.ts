import { describe, expect, it } from 'vitest';
import {
    daysLive,
    formatDaysLive,
} from '@/components/pages/og-components/OgComponents/liveSpan';

describe('daysLive', () => {
    it('counts the whole days between going live and retiring', () => {
        expect(daysLive('2026-09-27', '2026-12-19')).toBe(83);
        expect(daysLive('2026-01-01', '2026-01-02')).toBe(1);
    });

    it('is zero when retired the day it went live', () => {
        expect(daysLive('2026-05-05', '2026-05-05')).toBe(0);
    });

    it('counts across a leap day', () => {
        expect(daysLive('2028-02-28', '2028-03-01')).toBe(2);
    });

    it('gives up on a missing, malformed or backwards span', () => {
        expect(daysLive('', '2026-12-19')).toBeNull();
        expect(daysLive('2026-09-27', 'soon')).toBeNull();
        expect(daysLive('2026-12-19', '2026-09-27')).toBeNull();
    });
});

describe('formatDaysLive', () => {
    it('reads naturally for one day and for many', () => {
        expect(formatDaysLive(1)).toBe('1 day');
        expect(formatDaysLive(0)).toBe('0 days');
        expect(formatDaysLive(83)).toBe('83 days');
    });
});
