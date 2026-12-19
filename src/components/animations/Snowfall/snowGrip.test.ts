import { describe, expect, it } from 'vitest';
import {
    maximumShedRatePerSecond,
    snowGripAcceleration,
    snowGripTiltDegrees,
    snowShedAccelerationRange,
    snowShedTiltRange,
} from '@/components/animations/Snowfall/contents';
import { shedRatePerSecond } from '@/components/animations/Snowfall/snowGrip';

describe('shedRatePerSecond', () => {
    it('sheds nothing while a letter is carried gently and upright', () => {
        expect(shedRatePerSecond(0, 0)).toBe(0);
        expect(
            shedRatePerSecond(snowGripAcceleration, snowGripTiltDegrees)
        ).toBe(0);
    });

    it('sheds more the harder the letter is shaken, up to the maximum', () => {
        const halfway = shedRatePerSecond(
            snowGripAcceleration + snowShedAccelerationRange / 2,
            0
        );

        expect(halfway).toBeCloseTo(maximumShedRatePerSecond / 2);
        expect(
            shedRatePerSecond(
                snowGripAcceleration + snowShedAccelerationRange,
                0
            )
        ).toBeCloseTo(maximumShedRatePerSecond);
        expect(shedRatePerSecond(1e9, 0)).toBe(maximumShedRatePerSecond);
    });

    it('sheds as the letter leans either way, up to the maximum', () => {
        const leaning = snowGripTiltDegrees + snowShedTiltRange / 2;

        expect(shedRatePerSecond(0, leaning)).toBeCloseTo(
            maximumShedRatePerSecond / 2
        );
        expect(shedRatePerSecond(0, -leaning)).toBeCloseTo(
            shedRatePerSecond(0, leaning)
        );
        expect(shedRatePerSecond(0, 90)).toBe(maximumShedRatePerSecond);
    });

    it('goes by whichever of shaking and leaning is the stronger', () => {
        const shake = snowGripAcceleration + snowShedAccelerationRange / 4;
        const tilt = snowGripTiltDegrees + (snowShedTiltRange * 3) / 4;

        expect(shedRatePerSecond(shake, tilt)).toBeCloseTo(
            shedRatePerSecond(0, tilt)
        );
    });
});
