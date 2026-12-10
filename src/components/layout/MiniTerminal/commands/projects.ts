import type {
    TerminalCommand,
    TerminalLine,
} from '@/components/layout/MiniTerminal/types';
import {
    hobbyProjects,
    hobbyProjectsTitle,
    packageProjects,
    packageProjectsTitle,
    type Project,
} from '@/components/pages/home/ProjectsArea/contents';
import {
    commandSegment,
    linkSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';
import { renderTable } from '@/components/layout/MiniTerminal/commands/table';

/** A titled table of projects, each name linking to its repository. */
function projectTable(
    title: string,
    projects: Project[],
    columns: number
): TerminalLine[] {
    return [
        [textSegment(title, 'heading')],
        ...renderTable({
            headers: ['NAME', 'TYPE'],
            rows: projects.map((project) => [
                [linkSegment(project.name, project.repoURL)],
                [textSegment(project.category)],
            ]),
            maxWidth: columns,
        }),
    ];
}

export const projectsCommand: TerminalCommand = {
    name: 'projects',
    aliases: ['work'],
    usage: 'projects',
    description: 'Open source packages and tools',
    run: (_args, { columns }) => ({
        lines: [
            ...projectTable(packageProjectsTitle, packageProjects, columns),
            ...projectTable(hobbyProjectsTitle, hobbyProjects, columns),
            [textSegment('Details and demos: '), commandSegment('goto work')],
        ],
    }),
};
