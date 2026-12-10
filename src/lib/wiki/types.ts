// The portfolio data the GitHub wiki page is rendered from. `collectWikiData`
// fills it from the site's own sources; `renderWikiHome` turns it into
// Markdown. Kept as plain data so the renderer is a pure function.

export interface WikiLink {
    label: string;
    href: string;
}

export interface WikiRole {
    role: string;
    /** Context or promotion history, shown after the role in parentheses. */
    note?: string;
    period: string;
    highlights: string[];
}

export interface WikiCompany {
    company: string;
    companyURL?: string;
    roles: WikiRole[];
}

export interface WikiEducation {
    degree: string;
    institution: string;
    year: string;
}

export interface WikiNamedList {
    title: string;
    items: string[];
}

export interface WikiProject {
    name: string;
    href: string;
    description: string;
}

export interface WikiProjectGroup {
    title: string;
    projects: WikiProject[];
}

export interface WikiSetupItem {
    title: string;
    /** One line summing up the card: its specs, tags, gear or text. */
    summary: string;
}

export interface WikiSetupChapter {
    title: string;
    items: WikiSetupItem[];
}

export interface WikiData {
    name: string;
    title: string;
    country: string;
    careerStartYear: number;
    description: string;
    siteURL: string;
    /** Profiles linked under the intro, after the website. */
    profiles: WikiLink[];
    facets: { title: string; text: string }[];
    experience: WikiCompany[];
    education: WikiEducation[];
    skillGroups: WikiNamedList[];
    projectGroups: WikiProjectGroup[];
    /** Newest first. */
    articles: WikiLink[];
    articlesURL: string;
    setup: WikiSetupChapter[];
    usesURL: string;
    /** The site's top-level pages, besides the home page. */
    sitePages: WikiLink[];
    terminal: { shortcut: string; commands: string[] };
}
