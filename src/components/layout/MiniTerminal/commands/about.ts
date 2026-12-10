import type { TerminalCommand } from '@/components/layout/MiniTerminal/types';
import {
    addressCountry,
    careerExperience,
    currentJobTitle,
    currentWorkplace,
    currentWorkplaceURL,
    education,
    professionalTitle,
    siteName,
} from '@/config/constants';
import {
    commandSegment,
    linkSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';
import { renderTable } from '@/components/layout/MiniTerminal/commands/table';

export const aboutCommand: TerminalCommand = {
    name: 'about',
    usage: 'about',
    description: 'Who I am, in short',
    run: (_args, { columns }) => ({
        lines: [
            [textSegment(siteName, 'heading')],
            [textSegment(professionalTitle, 'accent')],
            ...renderTable({
                rows: [
                    [
                        [textSegment('Role', 'muted')],
                        [
                            textSegment(`${currentJobTitle} at`),
                            linkSegment(currentWorkplace, currentWorkplaceURL),
                        ],
                    ],
                    [
                        [textSegment('Location', 'muted')],
                        [textSegment(addressCountry)],
                    ],
                    [
                        [textSegment('Experience', 'muted')],
                        [textSegment(`${careerExperience}+ years`)],
                    ],
                    [
                        [textSegment('Education', 'muted')],
                        [textSegment(education)],
                    ],
                ],
                maxWidth: columns,
            }),
            [
                textSegment('More: '),
                commandSegment('skills'),
                textSegment(' '),
                commandSegment('projects'),
                textSegment(' '),
                commandSegment('resume'),
            ],
        ],
    }),
};
