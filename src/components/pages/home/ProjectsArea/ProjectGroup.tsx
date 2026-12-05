import MoreProjects from '@/components/pages/home/ProjectsArea/MoreProjects';
import ProjectGrid from '@/components/pages/home/ProjectsArea/ProjectGrid';
import ProjectGroupHeading from '@/components/pages/home/ProjectsArea/ProjectGroupHeading';
import type {
    CodeLinkPosition,
    Project,
} from '@/components/pages/home/ProjectsArea/contents';

/**
 * One titled group of project cards (e.g. "Hobby Projects"). The first
 * `collapsedCount` cards always show; the rest wait behind a "Show more"
 * toggle, which is left out entirely when every card already fits.
 * `indexOffset` is passed on so card glow hues stay distinct across groups;
 * the card numbers restart at 01 in every group. `codeLinkPosition` sets where
 * every card in the group puts its source code link.
 */
export default function ProjectGroup({
    title,
    projects,
    collapsedCount,
    revealRegionId,
    indexOffset = 0,
    codeLinkPosition = 'first',
}: {
    title: string;
    projects: Project[];
    collapsedCount: number;
    revealRegionId: string;
    indexOffset?: number;
    codeLinkPosition?: CodeLinkPosition;
}) {
    const visibleProjects = projects.slice(0, collapsedCount);
    const hiddenProjects = projects.slice(collapsedCount);

    return (
        <div className="mt-10 space-y-4">
            <ProjectGroupHeading
                title={title}
                count={projects.length}
            />
            <ProjectGrid
                projects={visibleProjects}
                indexOffset={indexOffset}
                codeLinkPosition={codeLinkPosition}
            />
            {hiddenProjects.length > 0 && (
                <MoreProjects revealRegionId={revealRegionId}>
                    <ProjectGrid
                        projects={hiddenProjects}
                        indexOffset={indexOffset + visibleProjects.length}
                        numberOffset={visibleProjects.length}
                        codeLinkPosition={codeLinkPosition}
                    />
                </MoreProjects>
            )}
        </div>
    );
}
