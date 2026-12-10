import type { WikiCompany, WikiData, WikiRole } from '@/lib/wiki/types';
import {
    bareLink,
    joinAsProse,
    markdownLink,
    markdownTable,
} from '@/lib/wiki/markdown';

// Renders the GitHub wiki's Home page from the portfolio's data. Everything
// that changes with the portfolio comes from `WikiData`; only the section
// headings, joining words and the one sentence about how the site is built
// are written here.

/** How many of the newest articles the page lists before linking to all. */
export const wikiArticleLimit = 10;

/**
 * Inline code that may itself hold a backtick (the `Ctrl+\`` shortcut): a
 * double-backtick span with padding spaces, as CommonMark allows.
 */
function codeSpan(text: string): string {
    return text.includes('`') ? `\`\` ${text} \`\`` : `\`${text}\``;
}

function roleText({ role, note }: WikiRole): string {
    return note ? `${role} (${note})` : role;
}

function companyText({ company, companyURL }: WikiCompany): string {
    return companyURL ? markdownLink(company, companyURL) : company;
}

function introSection(data: WikiData): string[] {
    const links = [
        markdownLink('Website', data.siteURL),
        ...data.profiles.map((profile) =>
            markdownLink(profile.label, profile.href)
        ),
    ];

    return [
        `# ${data.name}`,
        '',
        `> **${data.title}** from ${data.country}, building software professionally since ${data.careerStartYear}.`,
        '>',
        `> ${data.description}`,
        '',
        links.join(' · '),
    ];
}

function aboutSection(data: WikiData): string[] {
    return [
        '## About me',
        '',
        ...data.facets.map((facet) => `- **${facet.title}:** ${facet.text}`),
    ];
}

function experienceSection(data: WikiData): string[] {
    const rows = data.experience.flatMap((company) =>
        company.roles.map((role) => [
            role.period,
            roleText(role),
            companyText(company),
        ])
    );
    const highlights = data.experience.flatMap((company) => {
        const companyHighlights = company.roles.flatMap(
            (role) => role.highlights
        );
        if (companyHighlights.length === 0) {
            return [];
        }
        return [
            '',
            `**${company.company}**`,
            '',
            ...companyHighlights.map((highlight) => `- ${highlight}`),
        ];
    });
    const education = data.education.map(
        (entry) =>
            `**Education:** ${entry.degree}, ${entry.institution} (${entry.year}).`
    );

    return [
        '## Experience',
        '',
        ...markdownTable(['Period', 'Role', 'Company'], rows),
        ...highlights,
        ...(education.length > 0 ? ['', ...education] : []),
    ];
}

function skillsSection(data: WikiData): string[] {
    return [
        '## Skills',
        '',
        ...data.skillGroups.map(
            (group) => `- **${group.title}:** ${group.items.join(', ')}`
        ),
    ];
}

function openSourceSection(data: WikiData): string[] {
    return [
        '## Open source',
        ...data.projectGroups.flatMap((group) => [
            '',
            `**${group.title}**`,
            '',
            ...group.projects.map(
                (project) =>
                    `- ${markdownLink(project.name, project.href)}: ${project.description}`
            ),
        ]),
    ];
}

function writingSection(data: WikiData): string[] {
    if (data.articles.length === 0) {
        return [];
    }
    const listed = data.articles.slice(0, wikiArticleLimit);
    const more = data.articles.length - listed.length;

    return [
        '## Writing',
        '',
        `First-person stories about real problems from my work, on ${bareLink(data.articlesURL)}:`,
        '',
        ...listed.map(
            (article) => `- ${markdownLink(article.label, article.href)}`
        ),
        ...(more > 0
            ? ['', `${more} more on ${bareLink(data.articlesURL)}.`]
            : []),
    ];
}

function setupSection(data: WikiData): string[] {
    return [
        '## My setup',
        '',
        `The full list is on ${bareLink(data.usesURL)}.`,
        ...data.setup.flatMap((chapter) => [
            '',
            `### ${chapter.title}`,
            '',
            ...chapter.items.map(
                (item) => `- **${item.title}:** ${item.summary}`
            ),
        ]),
    ];
}

function siteSection(data: WikiData): string[] {
    const pages = joinAsProse(
        data.sitePages.map((page) => markdownLink(page.label, page.href))
    );
    const commands = joinAsProse(
        data.terminal.commands.map((command) => `\`${command}\``)
    );

    return [
        '## The site',
        '',
        `${bareLink(data.siteURL)} is my portfolio and blog: a Next.js and Tailwind CSS site, exported to static files and hosted on GitHub Pages. Besides the home page, it has ${pages}. Every page also has a small macOS-style terminal, opened from the \`>_\` tab on the right edge or with ${codeSpan(data.terminal.shortcut)}, that answers commands like ${commands}.`,
    ];
}

/** The wiki's Home page, as Markdown ending in a single newline. */
export function renderWikiHome(data: WikiData): string {
    const sections = [
        introSection(data),
        aboutSection(data),
        experienceSection(data),
        skillsSection(data),
        openSourceSection(data),
        writingSection(data),
        setupSection(data),
        siteSection(data),
    ].filter((section) => section.length > 0);

    return `${sections.map((section) => section.join('\n')).join('\n\n')}\n`;
}
