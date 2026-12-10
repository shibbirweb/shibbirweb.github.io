import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { WikiData } from '@/lib/wiki/types';
import { facets } from '@/components/pages/home/AboutMeArea/contents';
import {
    hobbyProjects,
    packageProjects,
} from '@/components/pages/home/ProjectsArea/contents';
import { stackGroups } from '@/components/pages/home/SkillsArea/contents';
import { getAllArticles } from '@/lib/posts';
import { usesChapters } from '@/app/uses/contents';

// The collector reads the real portfolio data. careerExperience is counted
// from the build time, which scripts/generate-wiki.ts stamps before loading the
// data; the same is done here (with a fresh module graph) so the about-me copy
// reads like the live site.
let data: WikiData;

beforeAll(async () => {
    vi.stubEnv('NEXT_PUBLIC_BUILD_TIME', '2026-06-01T00:00:00.000Z');
    vi.resetModules();
    const { collectWikiData } = await import('@/lib/wiki/collectWikiData');
    data = collectWikiData();
});

describe('collectWikiData', () => {
    it('counts career years from the stamped build time', () => {
        expect(data.careerStartYear).toBe(2019);
        expect(data.facets.map((facet) => facet.text).join(' ')).toContain(
            '7+ years'
        );
    });

    it('carries every about-me facet', () => {
        expect(data.facets.map((facet) => facet.title)).toEqual(
            facets.map((facet) => facet.title)
        );
    });

    it('carries every project, linked to its repository', () => {
        const projects = data.projectGroups.flatMap((group) => group.projects);

        expect(projects.map((project) => project.href)).toEqual(
            [...packageProjects, ...hobbyProjects].map(
                (project) => project.repoURL
            )
        );
    });

    it('carries every published article, newest first, as absolute links', () => {
        expect(data.articles.map((article) => article.label)).toEqual(
            getAllArticles().map((article) => article.title)
        );
        for (const article of data.articles) {
            expect(article.href).toMatch(/^https:\/\/shibbir\.me\/articles\//);
        }
    });

    it('leads the skills with AI engineering, then every stack group', () => {
        expect(data.skillGroups.map((group) => group.title).slice(1)).toEqual(
            stackGroups.map((group) => group.title)
        );
    });

    it('sums up every /uses card under its chapter', () => {
        expect(
            data.setup.map((chapter) => chapter.items.map((item) => item.title))
        ).toEqual(
            usesChapters.map((chapter) =>
                chapter.sections.map((section) => section.title)
            )
        );
        for (const item of data.setup.flatMap((chapter) => chapter.items)) {
            expect(item.summary.trim(), item.title).not.toBe('');
        }
    });

    it('takes experience and education from the resume', () => {
        expect(data.experience.length).toBeGreaterThan(0);
        expect(data.experience[0].roles[0].period).toMatch(/Present$/);
        expect(data.education.length).toBeGreaterThan(0);
    });
});
