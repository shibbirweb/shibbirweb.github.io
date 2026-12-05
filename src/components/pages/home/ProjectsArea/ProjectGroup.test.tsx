import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ProjectGroup from '@/components/pages/home/ProjectsArea/ProjectGroup';
import type {
    CodeLinkPosition,
    Project,
} from '@/components/pages/home/ProjectsArea/contents';

function makeProject(name: string): Project {
    return {
        name,
        category: 'Hobby Project',
        description: `${name} description.`,
        tech: ['TypeScript'],
        repoURL: `https://github.com/shibbirweb/${name.toLowerCase()}`,
        links: [
            {
                url: `https://example.com/${name.toLowerCase()}`,
                label: 'Website',
            },
        ],
    };
}

const projects = ['Alpha', 'Bravo', 'Charlie'].map(makeProject);

function renderGroup(
    collapsedCount: number,
    indexOffset?: number,
    codeLinkPosition?: CodeLinkPosition
) {
    render(
        <ProjectGroup
            title="Hobby Projects"
            projects={projects}
            collapsedCount={collapsedCount}
            revealRegionId="more-hobby-projects"
            indexOffset={indexOffset}
            codeLinkPosition={codeLinkPosition}
        />
    );
}

function linkLabelsOf(name: string) {
    const card = getCardHeading(name).closest('li');
    return [...(card?.querySelectorAll('a') ?? [])].map(
        (link) => link.textContent
    );
}

function getCardHeading(name: string) {
    return screen.getByRole('heading', { name, hidden: true });
}

function numberOf(name: string) {
    return getCardHeading(name).closest('li')?.textContent?.slice(0, 2);
}

function glowOf(name: string) {
    return getCardHeading(name)
        .closest('li')
        ?.style.getPropertyValue('--glow-a');
}

// Mirrors the golden-angle hue ProjectCard derives from its index.
function expectedGlow(index: number) {
    return `oklch(0.72 0.16 ${(index * 137.508) % 360})`;
}

describe('ProjectGroup', () => {
    it('shows its title', () => {
        renderGroup(2);

        expect(
            screen.getByRole('heading', { name: 'Hobby Projects' })
        ).toBeVisible();
    });

    it('counts every project in the group, including those behind Show more', () => {
        renderGroup(2);

        // Split across "03" and a screen reader " projects", so match the
        // element whose full text is the spoken count, not just "03" (a card
        // number can read "03" too).
        expect(
            screen.getByText(
                (_, element) =>
                    element?.textContent === '03 projects' &&
                    element.children.length === 1
            )
        ).toBeInTheDocument();
    });

    it('shows the first cards and holds the rest behind Show more', () => {
        renderGroup(2);

        expect(getCardHeading('Alpha')).toBeVisible();
        expect(getCardHeading('Bravo')).toBeVisible();
        expect(getCardHeading('Charlie')).not.toBeVisible();
        expect(
            screen.getByRole('button', { name: 'Show more' })
        ).toHaveAttribute('aria-controls', 'more-hobby-projects');
    });

    it('reveals the held back cards on Show more', async () => {
        const user = userEvent.setup();
        renderGroup(2);

        await user.click(screen.getByRole('button', { name: 'Show more' }));

        expect(getCardHeading('Charlie')).toBeVisible();
    });

    it('numbers the glow from its offset and carries on behind Show more', () => {
        renderGroup(2, 6);

        expect(glowOf('Alpha')).toBe(expectedGlow(6));
        expect(glowOf('Bravo')).toBe(expectedGlow(7));
        expect(glowOf('Charlie')).toBe(expectedGlow(8));
    });

    it('numbers its cards from 01 whatever its offset, carrying on behind Show more', () => {
        renderGroup(2, 6);

        expect(numberOf('Alpha')).toBe('01');
        expect(numberOf('Bravo')).toBe('02');
        expect(numberOf('Charlie')).toBe('03');
    });

    it('leads every card with its code link by default', () => {
        renderGroup(2);

        expect(linkLabelsOf('Alpha')).toEqual(['Code', 'Website']);
        expect(linkLabelsOf('Charlie')).toEqual(['Code', 'Website']);
    });

    it('puts the code link last on every card, behind Show more too, when asked', () => {
        renderGroup(2, 0, 'last');

        expect(linkLabelsOf('Alpha')).toEqual(['Website', 'Code']);
        expect(linkLabelsOf('Charlie')).toEqual(['Website', 'Code']);
    });

    it('leaves the toggle out when every card fits', () => {
        renderGroup(projects.length);

        expect(getCardHeading('Charlie')).toBeVisible();
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
});
