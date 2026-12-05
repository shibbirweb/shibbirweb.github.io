import ExternalLinkIcon from '@/components/icons/external-link';
import GithubIcon from '@/components/icons/github';
import ProjectLink from '@/components/pages/home/ProjectsArea/ProjectLink';
import type {
    CodeLinkPosition,
    Project,
} from '@/components/pages/home/ProjectsArea/contents';
import { monoTextClassName } from '@/components/pages/common/monoText';
import { cn } from '@/utils/cn';

/**
 * The tile's footer: the source repo and every distribution or docs link, as
 * compact mono links under a hairline. `codeLinkPosition` puts the source link
 * ahead of the others (packages, where the code is the product) or after them
 * (hobby projects, which lead with their website, demo or releases).
 */
export default function ProjectLinks({
    project,
    codeLinkPosition = 'first',
}: {
    project: Project;
    codeLinkPosition?: CodeLinkPosition;
}) {
    const codeLink = (
        <ProjectLink
            href={project.repoURL}
            label="Code"
            ariaLabel={`${project.name} source on GitHub`}
            Icon={GithubIcon}
        />
    );

    return (
        <div
            className={cn(
                monoTextClassName,
                'border-foreground/10 mt-4 flex flex-wrap items-center gap-x-4 border-t pt-2 text-xs'
            )}
        >
            {codeLinkPosition === 'first' && codeLink}
            {project.links?.map((link) => (
                <ProjectLink
                    key={link.url}
                    href={link.url}
                    label={link.label}
                    ariaLabel={`${project.name}, ${link.label}`}
                    Icon={ExternalLinkIcon}
                />
            ))}
            {codeLinkPosition === 'last' && codeLink}
        </div>
    );
}
