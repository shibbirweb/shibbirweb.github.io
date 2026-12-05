'use client';

import { useRef, type ReactNode } from 'react';
import { useSpotlightSurfaces } from '@/components/pages/common/hooks/useSpotlightSurfaces';
import { useOpenCardRowHeights } from '@/components/pages/home/ProjectsArea/hooks/useOpenCardRowHeights';

/**
 * The project grid's <ul>: like SpotlightList, it holds the one delegated
 * pointer listener behind every card's cursor spotlight, and it also keeps an
 * opened card's row neighbours at their collapsed height so only the opened
 * card grows. `children` are the already rendered cards, which stay server
 * components.
 */
export default function ProjectGridList({
    className,
    children,
}: {
    className: string;
    children: ReactNode;
}) {
    const listRef = useRef<HTMLUListElement>(null);
    useSpotlightSurfaces(listRef);
    useOpenCardRowHeights(listRef);

    return (
        <ul
            ref={listRef}
            className={className}
        >
            {children}
        </ul>
    );
}
