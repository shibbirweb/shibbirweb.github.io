import { describe, expect, it } from 'vitest';
import { contactCommand } from '@/components/layout/MiniTerminal/commands/contact';
import { socialLinks } from '@/components/pages/home/HeroArea/contents';
import { siteAuthorEmail } from '@/config/constants';
import {
    commandContext,
    linesText,
    segmentsOfType,
} from '@tests/helpers/terminal';

describe('contact command', () => {
    const { lines } = contactCommand.run([], commandContext());
    const links = segmentsOfType(lines, 'link');

    it('links the email address with mailto', () => {
        expect(links).toContainEqual({
            type: 'link',
            text: siteAuthorEmail,
            href: `mailto:${siteAuthorEmail}`,
        });
    });

    it('links every social profile, printed without the protocol or www', () => {
        const text = linesText(lines);

        for (const social of socialLinks) {
            const link = links.find((segment) => segment.href === social.href);

            expect(link, social.name).toBeDefined();
            expect(link?.text).not.toMatch(/^https?:\/\/|^www\./);
            expect(text).toContain(social.name);
        }
    });

    it('sets the addresses out in a SERVICE / ADDRESS table', () => {
        expect(linesText(lines)).toMatch(/│ SERVICE\s+│ ADDRESS\s+│/);
    });

    it('points at the contact form', () => {
        expect(
            segmentsOfType(lines, 'command').map(
                (segment) => segment.commandLine
            )
        ).toEqual(['goto contact']);
    });
});
