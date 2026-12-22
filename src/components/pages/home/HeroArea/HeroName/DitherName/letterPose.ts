import type { Point } from '@/components/pages/home/HeroArea/HeroName/DitherName/dissolveField';

/** How a letter is pulled and leaning, relative to where it rests. */
export type LetterPose = {
    offsetX: number;
    offsetY: number;
    rotationRadians: number;
};

/**
 * Where `point` falls on a pulled letter as if the letter were at rest: the
 * reverse of its pull and of its lean about `pivot`.
 */
export function toRestingPoint(
    point: Point,
    pose: LetterPose,
    pivot: Point
): Point {
    const cos = Math.cos(pose.rotationRadians);
    const sin = Math.sin(pose.rotationRadians);
    const armX = point.x - pose.offsetX - pivot.x;
    const armY = point.y - pose.offsetY - pivot.y;
    return {
        x: pivot.x + armX * cos + armY * sin,
        y: pivot.y - armX * sin + armY * cos,
    };
}
