import SpotlightBorder from '@/components/pages/common/SpotlightBorder';
import { spotlightSurfaceProps } from '@/components/pages/common/spotlightSurface';
import ProjectDescription from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription';
import ProjectCardMeta from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectCardMeta';
import ProjectLinks from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectLinks';
import ProjectTechLine from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectTechLine';
import styles from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectCard.module.css';
import type {
    CodeLinkPosition,
    Project,
} from '@/components/pages/home/ProjectsArea/contents';
import { cn } from '@/utils/cn';
import type { CSSProperties } from 'react';

/**
 * A compact "package index" tile: a numbered mono header, the name, a
 * three-line description with a "Read more" toggle when it overflows (the full
 * text stays in the markup), the stack as one slash-separated line, and the links in a hairline
 * footer. A thin ribbon in the card's own hue marks its left edge and runs the
 * full height on hover.
 *
 * `index` is the card's page-wide position and only drives its hue, so colours
 * stay distinct across groups; `number` is the 1-based position shown in the
 * header, counted within the card's own group.
 */
export default function ProjectCard({
    project,
    index,
    number,
    codeLinkPosition = 'first',
}: {
    project: Project;
    index: number;
    number: number;
    codeLinkPosition?: CodeLinkPosition;
}) {
    // Give every card its own multi-hue accent, generated from its position with
    // the golden angle so consecutive cards land far apart on the colour wheel.
    // Driven only by the index, so any project added to contents.ts gets a fresh,
    // distinct hue automatically. The three hues feed the ribbon and the layered
    // washes in ProjectCard.module.css; softness/theme handling live there.
    const hue = (index * 137.508) % 360;
    const glow = {
        '--glow-a': `oklch(0.72 0.16 ${hue})`,
        '--glow-b': `oklch(0.72 0.16 ${hue + 40})`,
        '--glow-c': `oklch(0.72 0.16 ${hue + 80})`,
    } as CSSProperties;

    return (
        <li
            {...spotlightSurfaceProps}
            style={glow}
            className={cn(
                styles.card,
                'group/card border-foreground/10 hover:border-foreground/25 relative isolate flex flex-col rounded-xl border p-5 transition-colors duration-300'
            )}
        >
            <span
                aria-hidden
                className={styles.ribbon}
            />

            <ProjectCardMeta
                number={number}
                category={project.category}
            />
            <h4 className="mt-2 text-base leading-snug font-bold sm:text-lg">
                {project.name}
            </h4>
            <ProjectDescription
                projectName={project.name}
                description={project.description}
            />

            <ProjectTechLine tech={project.tech} />
            <ProjectLinks
                project={project}
                codeLinkPosition={codeLinkPosition}
            />

            <SpotlightBorder className={styles.spotlightBorder} />
        </li>
    );
}
