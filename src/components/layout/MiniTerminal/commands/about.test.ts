import { describe, expect, it } from 'vitest';
import { aboutCommand } from '@/components/layout/MiniTerminal/commands/about';
import {
    addressCountry,
    careerExperience,
    currentWorkplace,
    currentWorkplaceURL,
    education,
    professionalTitle,
    siteName,
} from '@/config/constants';
import {
    commandContext,
    linesText,
    linkTextFor,
    segmentsOfType,
} from '@tests/helpers/terminal';

describe('about command', () => {
    const { lines, effect } = aboutCommand.run([], commandContext());
    const text = linesText(lines);

    it('introduces the site owner from the site constants', () => {
        expect(text).toContain(siteName);
        expect(text).toContain(professionalTitle);
        expect(text).toContain(addressCountry);
        expect(text).toContain(`${careerExperience}+ years`);
        expect(text).toContain(education);
    });

    it('sets the details out in a table', () => {
        expect(text).toMatch(/│ Location\s+│ /);
        expect(text).toContain('└');
    });

    it('links the current workplace', () => {
        expect(linkTextFor(lines, currentWorkplaceURL)).toBe(currentWorkplace);
    });

    it('suggests where to go next', () => {
        expect(
            segmentsOfType(lines, 'command').map(
                (segment) => segment.commandLine
            )
        ).toEqual(['skills', 'projects', 'resume']);
    });

    it('has no side effect', () => {
        expect(effect).toBeUndefined();
    });
});
