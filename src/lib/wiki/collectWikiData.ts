// Gathers the GitHub wiki's content from the same sources the site renders, so
// the wiki stays in step with the portfolio: site constants, the home page
// sections' contents.ts, the resume and /uses data, and the published articles.
// Node-only (articles are read from disk); run by scripts/generate-wiki.ts.

import type { WikiData, WikiSetupItem } from '@/lib/wiki/types';
import {
    addressCountry,
    careerStartYear,
    professionalTitle,
    siteDescription,
    siteName,
    siteURL,
} from '@/config/constants';
import { facets } from '@/components/pages/home/AboutMeArea/contents';
import { socialLinks } from '@/components/pages/home/HeroArea/contents';
import {
    aiShowcaseTitle,
    aiToolkit,
    featuredAiSkills,
    stackGroups,
} from '@/components/pages/home/SkillsArea/contents';
import {
    hobbyProjects,
    hobbyProjectsTitle,
    packageProjects,
    packageProjectsTitle,
    type Project,
} from '@/components/pages/home/ProjectsArea/contents';
import {
    articlesItem,
    pageItems,
    resumeItem,
} from '@/components/layout/Navbar/contents';
import {
    suggestedCommands,
    terminalShortcutLabel,
} from '@/components/layout/MiniTerminal/contents';
import { tokenLabel } from '@/components/pages/common/TokenLine/types';
import type {
    UsesBlockData,
    UsesSectionData,
} from '@/components/pages/uses/types';
import type { ExperiencePosition } from '@/components/pages/resume/types';
import { resumeSections } from '@/app/resume/contents';
import { usesChapters } from '@/app/uses/contents';
import { getAllArticles } from '@/lib/posts';

/** A site path as an absolute URL. */
function absoluteUrl(path: string): string {
    return `${siteURL}${path}`;
}

/** A role's context or promotion history, for after its title. */
function roleNote(position: ExperiencePosition): string | undefined {
    if (position.context) {
        return (
            position.context.charAt(0).toLowerCase() + position.context.slice(1)
        );
    }
    if (position.promotedFrom && position.promotedFrom.length > 0) {
        return `promoted from ${position.promotedFrom.join(', ')}`;
    }

    return undefined;
}

/** One /uses block as a short phrase: its specs, tags, gear or text. */
function blockSummary(block: UsesBlockData): string {
    if (block.kind === 'text') {
        return block.text;
    }
    if (block.kind === 'gear') {
        return block.gear.map((item) => item.name).join(', ');
    }
    // Spec values can hold commas of their own ("RTX, 16GB"), so specs are
    // set apart with a middle dot; tags are single names and take commas.
    const list =
        block.kind === 'specs'
            ? block.specs.map((spec) => spec.value).join(' · ')
            : block.tags.map(tokenLabel).join(', ');

    return block.label ? `${block.label}: ${list}` : list;
}

function setupItem(section: UsesSectionData): WikiSetupItem {
    return {
        title: section.title,
        summary: section.blocks.map(blockSummary).join('; '),
    };
}

function projectEntries(projects: Project[]) {
    return projects.map((project) => ({
        name: project.name,
        href: project.repoURL,
        description: project.description,
    }));
}

/** Everything the wiki's Home page shows, read from the portfolio's data. */
export function collectWikiData(): WikiData {
    const experience = resumeSections.flatMap((section) =>
        section.kind === 'experience' ? section.entries : []
    );
    const education = resumeSections.flatMap((section) =>
        section.kind === 'education' ? section.entries : []
    );

    return {
        name: siteName,
        title: professionalTitle,
        country: addressCountry,
        careerStartYear,
        description: siteDescription,
        siteURL,
        profiles: socialLinks.map((social) => ({
            label: social.name,
            href: social.href,
        })),
        facets: facets.map(({ title, text }) => ({ title, text })),
        experience: experience.map((entry) => ({
            company: entry.company,
            companyURL: entry.companyURL,
            roles: entry.positions.map((position) => ({
                role: position.role,
                note: roleNote(position),
                period: position.period,
                highlights: position.highlights ?? [],
            })),
        })),
        education: education.map((entry) => ({
            degree: entry.degree,
            institution: entry.institution,
            year: entry.year,
        })),
        skillGroups: [
            {
                title: aiShowcaseTitle,
                items: [...featuredAiSkills, ...aiToolkit].map(
                    (skill) => skill.name
                ),
            },
            ...stackGroups.map((group) => ({
                title: group.title,
                items: group.skills.map((skill) => skill.name),
            })),
        ],
        projectGroups: [
            {
                title: packageProjectsTitle,
                projects: projectEntries(packageProjects),
            },
            {
                title: hobbyProjectsTitle,
                projects: projectEntries(hobbyProjects),
            },
        ],
        articles: getAllArticles().map((article) => ({
            label: article.title,
            href: absoluteUrl(`/articles/${article.slug}`),
        })),
        articlesURL: absoluteUrl(articlesItem.href),
        setup: usesChapters.map((chapter) => ({
            title: chapter.title,
            items: chapter.sections.map(setupItem),
        })),
        usesURL: absoluteUrl('/uses'),
        sitePages: [articlesItem, ...pageItems, resumeItem].map((item) => ({
            label: item.label,
            href: absoluteUrl(item.href),
        })),
        terminal: {
            shortcut: terminalShortcutLabel,
            commands: suggestedCommands,
        },
    };
}
