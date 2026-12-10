import type { ReactNode } from 'react';

export type TrafficLightKind = 'close' | 'minimize' | 'zoom';

/**
 * The marks macOS draws inside its window lights, on the same 12px grid as
 * the dot: a thin cross, a thin bar, and the full-screen pair of solid
 * triangles pointing into opposite corners.
 */
const glyphShapes: Record<TrafficLightKind, ReactNode> = {
    close: (
        <path
            d="M3.7 3.7l4.6 4.6M8.3 3.7L3.7 8.3"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
        />
    ),
    minimize: (
        <path
            d="M3 6h6"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
        />
    ),
    zoom: (
        <path
            d="M3.1 3.1h4.1L3.1 7.2zM8.9 8.9H4.8l4.1-4.1z"
            fill="currentColor"
        />
    ),
};

/** One light's glyph, sized to sit exactly over its 12px dot. */
export default function TrafficLightGlyph({
    kind,
    className,
}: {
    kind: TrafficLightKind;
    className?: string;
}) {
    return (
        <svg
            aria-hidden
            viewBox="0 0 12 12"
            className={className}
            xmlns="http://www.w3.org/2000/svg"
        >
            {glyphShapes[kind]}
        </svg>
    );
}
