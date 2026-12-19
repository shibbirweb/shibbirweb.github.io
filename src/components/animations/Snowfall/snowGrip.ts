import {
    maximumShedRatePerSecond,
    snowGripAcceleration,
    snowGripTiltDegrees,
    snowShedAccelerationRange,
    snowShedTiltRange,
} from '@/components/animations/Snowfall/contents';

function clampShare(value: number): number {
    return Math.min(1, Math.max(0, value));
}

/**
 * The share of a letter's snow that comes loose per second: none while it is
 * carried gently, building up the harder it is shaken (`shake`, its
 * acceleration in CSS px per second squared) or the further it leans.
 */
export function shedRatePerSecond(
    shake: number,
    rotationDegrees: number
): number {
    const shakeShare = clampShare(
        (shake - snowGripAcceleration) / snowShedAccelerationRange
    );
    const tiltShare = clampShare(
        (Math.abs(rotationDegrees) - snowGripTiltDegrees) / snowShedTiltRange
    );
    return maximumShedRatePerSecond * Math.max(shakeShare, tiltShare);
}
