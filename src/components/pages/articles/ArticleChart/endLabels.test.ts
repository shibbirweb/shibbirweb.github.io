import { describe, expect, it } from 'vitest';
import {
    END_LABEL_MIN_GAP,
    pickEndLabels,
} from '@/components/pages/articles/ArticleChart/endLabels';

describe('pickEndLabels', () => {
    it('labels every line whose end sits clear of the others', () => {
        expect(
            pickEndLabels([
                { seriesIndex: 0, y: 100 },
                { seriesIndex: 1, y: 200 },
                { seriesIndex: 2, y: 300 },
            ])
        ).toEqual([0, 1, 2]);
    });

    it('drops the later of two ends that are too close, so the earlier series wins', () => {
        expect(
            pickEndLabels([
                { seriesIndex: 0, y: 290 },
                { seriesIndex: 1, y: 40 },
                { seriesIndex: 2, y: 282 },
            ])
        ).toEqual([0, 1]);
    });

    it('keeps two ends exactly the minimum gap apart', () => {
        expect(
            pickEndLabels([
                { seriesIndex: 0, y: 100 },
                { seriesIndex: 1, y: 100 + END_LABEL_MIN_GAP },
            ])
        ).toEqual([0, 1]);
    });

    it('accepts a custom gap', () => {
        expect(
            pickEndLabels(
                [
                    { seriesIndex: 0, y: 100 },
                    { seriesIndex: 1, y: 130 },
                ],
                40
            )
        ).toEqual([0]);
    });
});
