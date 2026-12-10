import IndexCard from '@/components/pages/common/IndexCard';
import IndexCardMeta from '@/components/pages/common/IndexCardMeta';
import TokenLine from '@/components/pages/common/TokenLine';
import ProjectDescription from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectDescription';
import ProjectLinks from '@/components/pages/home/ProjectsArea/ProjectCard/ProjectLinks';
import type {
    CodeLinkPosition,
    Project,
} from '@/components/pages/home/ProjectsArea/contents';

/**
 * A compact "package index" tile: a numbered mono header, the name, a
 * three-line description with a "Read more" toggle when it overflows (the full
 * text stays in the markup), the stack as one line of slanted tags, and the links
 * in a hairline footer. The surface (hue ribbon, aurora, cursor spotlight) is the
 * shared IndexCard, which the /uses cards use too.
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
    return (
        <IndexCard index={index}>
            <IndexCardMeta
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

            <TokenLine tokens={project.tech} />
            <ProjectLinks
                project={project}
                codeLinkPosition={codeLinkPosition}
            />
        </IndexCard>
    );
}
