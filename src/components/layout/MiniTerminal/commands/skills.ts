import type { TerminalCommand } from '@/components/layout/MiniTerminal/types';
import {
    aiShowcaseTitle,
    aiToolkit,
    featuredAiSkills,
    stackGroups,
    type Skill,
} from '@/components/pages/home/SkillsArea/contents';
import {
    commandSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';
import {
    renderTable,
    type TableCell,
} from '@/components/layout/MiniTerminal/commands/table';

/** A short row label for the AI toolkit, which the section titles at length. */
const aiToolkitRowLabel = 'AI Toolkit';

function skillRow(
    area: string,
    skills: Skill[],
    tone: 'default' | 'accent' = 'default'
): TableCell[] {
    return [
        [textSegment(area)],
        [textSegment(skills.map((skill) => skill.name).join(', '), tone)],
    ];
}

export const skillsCommand: TerminalCommand = {
    name: 'skills',
    usage: 'skills',
    description: 'AI focus and the stack under it',
    run: (_args, { columns }) => ({
        lines: [
            ...renderTable({
                headers: ['AREA', 'SKILLS'],
                rows: [
                    skillRow(aiShowcaseTitle, featuredAiSkills, 'accent'),
                    skillRow(aiToolkitRowLabel, aiToolkit),
                    ...stackGroups.map((group) =>
                        skillRow(group.title, group.skills)
                    ),
                ],
                maxWidth: columns,
            }),
            [
                textSegment('See them on the page: '),
                commandSegment('goto skills'),
            ],
        ],
    }),
};
