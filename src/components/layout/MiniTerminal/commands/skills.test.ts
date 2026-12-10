import { describe, expect, it } from 'vitest';
import { skillsCommand } from '@/components/layout/MiniTerminal/commands/skills';
import {
    aiShowcaseTitle,
    allSkills,
    stackGroups,
} from '@/components/pages/home/SkillsArea/contents';
import {
    commandContext,
    linesText,
    segmentsOfType,
} from '@tests/helpers/terminal';

describe('skills command', () => {
    const { lines } = skillsCommand.run([], commandContext());
    const text = linesText(lines);

    it('lists every skill from the skills section', () => {
        for (const skill of allSkills) {
            expect(text).toContain(skill.name);
        }
    });

    it('sets the skills out in an AREA / SKILLS table, a row per group', () => {
        expect(text).toMatch(/│ AREA\s+│ SKILLS\s+│/);
        expect(text).toContain(aiShowcaseTitle);
        for (const group of stackGroups) {
            expect(text).toMatch(new RegExp(`│ ${group.title}\\s+│`));
        }
    });

    it('offers a jump to the skills section', () => {
        expect(
            segmentsOfType(lines, 'command').map(
                (segment) => segment.commandLine
            )
        ).toEqual(['goto skills']);
    });
});
