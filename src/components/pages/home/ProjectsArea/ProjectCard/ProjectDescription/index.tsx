'use client';

import { collapsedDescriptionClassName } from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/descriptionClamp';
import { useAnimatedDescriptionClamp } from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/hooks/useAnimatedDescriptionClamp';
import { useCollapseAfterPointerLeave } from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/hooks/useCollapseAfterPointerLeave';
import { useLineClampOverflow } from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/hooks/useLineClampOverflow';
import DescriptionToggle from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription/DescriptionToggle';
import { cn } from '@/utils/cn';
import { useId, useRef } from 'react';

/**
 * A project card's description, clamped to three lines with a "Read more"
 * toggle that reveals the rest in place, gliding open and closed. Once the
 * mouse leaves an opened card for two seconds it folds back on its own. The
 * toggle only appears when the text really overflows the clamp, so short
 * descriptions stay clean, and the full text is always in the markup for
 * crawlers and in-page find.
 *
 * The wrapper takes the leftover height when a grid row stretches the card;
 * growing the clamped paragraph itself would let some engines paint the lines
 * past the clamp below the ellipsis.
 */
export default function ProjectDescription({
    projectName,
    description,
}: {
    projectName: string;
    description: string;
}) {
    const descriptionId = useId();
    const descriptionRef = useRef<HTMLParagraphElement>(null);
    const { open, toggle, collapse } =
        useAnimatedDescriptionClamp(descriptionRef);
    useCollapseAfterPointerLeave(descriptionRef, open, collapse);
    const overflowing = useLineClampOverflow(descriptionRef, open);

    return (
        <div className="mt-2 grow">
            <p
                ref={descriptionRef}
                id={descriptionId}
                className={cn(
                    'text-foreground/70 text-sm leading-relaxed',
                    !open && collapsedDescriptionClassName
                )}
            >
                {description}
            </p>
            {(open || overflowing) && (
                <DescriptionToggle
                    projectName={projectName}
                    descriptionId={descriptionId}
                    open={open}
                    onToggle={toggle}
                />
            )}
        </div>
    );
}
