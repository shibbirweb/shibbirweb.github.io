import type { TerminalCommand } from '@/components/layout/MiniTerminal/types';
import { siteAuthorEmail } from '@/config/constants';
import { socialLinks } from '@/components/pages/home/HeroArea/contents';
import {
    commandSegment,
    linkSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';
import { renderTable } from '@/components/layout/MiniTerminal/commands/table';

/**
 * A link's address without the protocol or www, the way a terminal would print
 * it.
 */
function displayUrl(href: string): string {
    return href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

export const contactCommand: TerminalCommand = {
    name: 'contact',
    usage: 'contact',
    description: 'Email and social links',
    run: (_args, { columns }) => ({
        lines: [
            ...renderTable({
                headers: ['SERVICE', 'ADDRESS'],
                rows: [
                    [
                        [textSegment('Email')],
                        [
                            linkSegment(
                                siteAuthorEmail,
                                `mailto:${siteAuthorEmail}`
                            ),
                        ],
                    ],
                    ...socialLinks.map((social) => [
                        [textSegment(social.name)],
                        [linkSegment(displayUrl(social.href), social.href)],
                    ]),
                ],
                maxWidth: columns,
            }),
            [
                textSegment('Or send a message: '),
                commandSegment('goto contact'),
            ],
        ],
    }),
};
