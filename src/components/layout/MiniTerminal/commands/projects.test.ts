import { describe, expect, it } from 'vitest';
import { projectsCommand } from '@/components/layout/MiniTerminal/commands/projects';
import {
    hobbyProjects,
    packageProjects,
} from '@/components/pages/home/ProjectsArea/contents';
import {
    commandContext,
    linesText,
    linkTextFor,
    segmentsOfType,
} from '@tests/helpers/terminal';

describe('projects command', () => {
    const { lines } = projectsCommand.run([], commandContext());

    it('links every project to its repository', () => {
        for (const project of [...packageProjects, ...hobbyProjects]) {
            expect(linkTextFor(lines, project.repoURL)).toBe(project.name);
        }
    });

    it('lists each group in a NAME / TYPE table', () => {
        expect(linesText(lines).match(/│ NAME\s+│ TYPE\s+│/g)).toHaveLength(2);
    });

    it('groups packages ahead of hobby projects', () => {
        const text = linesText(lines);

        expect(text.indexOf('Packages & Plugins')).toBeLessThan(
            text.indexOf('Hobby Projects')
        );
    });

    it('is also reachable as work and points at the section', () => {
        expect(projectsCommand.aliases).toContain('work');
        expect(
            segmentsOfType(lines, 'command').map(
                (segment) => segment.commandLine
            )
        ).toEqual(['goto work']);
    });
});
