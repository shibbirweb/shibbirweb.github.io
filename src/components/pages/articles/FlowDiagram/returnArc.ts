import type { FlowDirection } from '@/components/pages/articles/FlowDiagram/types';

// The path for a hop that runs backwards, against the layout's flow, such as a
// webhook coming back to the app that started the exchange. A step path would
// have to squeeze around the boxes it connects, and its label lands on top of the
// others. A curve that swings out past both boxes and comes back in reads as "and
// then it comes back". In a left-to-right diagram the curve dips under the boxes;
// in a top-to-bottom one it swings out to their right.

/** How far past the outer handle the curve's control points sit. */
export const RETURN_ARC_DEPTH = 150;
/** How far past each end the curve swings out along the flow before turning. */
export const RETURN_ARC_REACH = 90;

export interface HopEnds {
    sourceX: number;
    sourceY: number;
    targetX: number;
    targetY: number;
}

/**
 * A hop is a return when its target sits behind its source: to the left in a
 * left-to-right diagram, above it in a top-to-bottom one.
 */
export function isReturnHop(
    { sourceX, sourceY, targetX, targetY }: HopEnds,
    direction: FlowDirection = 'LR'
): boolean {
    if (direction === 'TB') {
        return targetY < sourceY;
    }
    return targetX < sourceX;
}

/**
 * The SVG path for a return hop, plus where its label sits, in the same
 * `[path, labelX, labelY]` shape React Flow's path helpers return. The label is
 * the curve's midpoint, the point furthest out from the boxes.
 */
export function returnArcPath(
    { sourceX, sourceY, targetX, targetY }: HopEnds,
    direction: FlowDirection = 'LR'
): [path: string, labelX: number, labelY: number] {
    if (direction === 'TB') {
        return sideArcPath({ sourceX, sourceY, targetX, targetY });
    }

    const controlY = Math.max(sourceY, targetY) + RETURN_ARC_DEPTH;
    const sourceControlX = sourceX + RETURN_ARC_REACH;
    const targetControlX = targetX - RETURN_ARC_REACH;

    const path =
        `M ${sourceX},${sourceY} ` +
        `C ${sourceControlX},${controlY} ${targetControlX},${controlY} ${targetX},${targetY}`;

    // A cubic Bezier at t = 0.5 weighs its four points 1/8, 3/8, 3/8, 1/8.
    const labelX =
        (sourceX + 3 * sourceControlX + 3 * targetControlX + targetX) / 8;
    const labelY = (sourceY + 6 * controlY + targetY) / 8;

    return [path, labelX, labelY];
}

/** The top-to-bottom return: leaves downwards, swings right, enters from above. */
function sideArcPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
}: HopEnds): [path: string, labelX: number, labelY: number] {
    const controlX = Math.max(sourceX, targetX) + RETURN_ARC_DEPTH;
    const sourceControlY = sourceY + RETURN_ARC_REACH;
    const targetControlY = targetY - RETURN_ARC_REACH;

    const path =
        `M ${sourceX},${sourceY} ` +
        `C ${controlX},${sourceControlY} ${controlX},${targetControlY} ${targetX},${targetY}`;

    const labelX = (sourceX + 6 * controlX + targetX) / 8;
    const labelY =
        (sourceY + 3 * sourceControlY + 3 * targetControlY + targetY) / 8;

    return [path, labelX, labelY];
}
