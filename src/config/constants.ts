import { getBuiltAt } from '@/lib/version';

export const siteURL: string = 'https://shibbir.me';
export const facebookPageId: string = '123805794398882';
export const googleTagManagerId: string = 'GTM-W4DC9Z6';

// giscus comment widget (GitHub Discussions). giscusRepoId and giscusCategoryId
// are opaque node IDs generated at https://giscus.app after enabling Discussions
// on the repo and installing the giscus GitHub App; fill them in from there.
// The widget shows a configuration error until both IDs are set.
export const giscusRepo: string = 'shibbirweb/shibbirweb.github.io';
export const giscusRepoId: string = 'MDEwOlJlcG9zaXRvcnkxNTQ4NTA5NjI=';
export const giscusCategory: string = 'Comments';
export const giscusCategoryId: string = 'DIC_kwDOCTrWks4DBBu5';

export const siteName: string = 'Shibbir Ahmed';
export const professionalTitle: string = 'Senior Full-Stack & AI Engineer';
export const personGivenName: string = 'Shibbir';
export const personFamilyName: string = 'Ahmed';
export const siteDescription: string =
    'Senior Full-Stack Software Engineer building scalable web applications and backend systems, now focused on AI engineering with LLMs, RAG, and vector search.';
export const twitterUsername: string = '@shibbirweb';
export const siteLocale: string = 'en_US';
export const siteKeywords: string[] = [
    'Shibbir Ahmed',
    'Full Stack Developer',
    'Web Developer',
    'Software Engineer',
    'Portfolio',
    'PHP',
    'Laravel',
    'Vue.js',
    'HTML',
    'CSS',
    'JavaScript',
    'React',
    'Node.js',
    'Express.js',
    'MySQL',
    'Next.js',
    'Nuxt.js',
    'Tailwind CSS',
    'Senior Software Engineer',
    'TypeScript',
    'Docker',
    'PostgreSQL',
    'REST API',
    'AI Engineer',
    'LLM',
    'RAG',
    'Vector Database',
];
export const siteAuthor: string = 'Shibbir Ahmed';
export const siteAuthorEmail: string = 'shibbirweb@gmail.com';
export const siteThumbnail: string = `${siteURL}/images/shibbir-ahmed.jpg`;
export const resumeThumbnail: string = `${siteURL}/images/og-resume-shibbir-ahmed.png`;
export const defaultThumbnail: string = `${siteURL}/images/og-default-shibbir-ahmed.png`;

// workplace
export const currentJobTitle: string = 'Senior Software Engineer (Full Stack)';
export const currentWorkplace: string = 'RoBenDevs';
export const currentWorkplaceURL: string = 'https://robendevs.com';
// Derived from the build stamp rather than `new Date()`: this module reaches the
// client bundle, so a live `getFullYear()` would re-evaluate in the browser and
// disagree with the prerendered HTML once the year turned on a stale deploy.
/** The year I started building software professionally. */
export const careerStartYear: number = 2019;
export const careerExperience: number =
    new Date(getBuiltAt()).getUTCFullYear() - careerStartYear;

// education
export const education: string = 'Bachelor of Science in Mathematics';
export const educationURL: string = 'https://www.nu.ac.bd';

// location
export const addressCountry: string = 'Bangladesh';

// social links
export const linkedInURL: string = 'https://www.linkedin.com/in/shibbirweb';
export const githubUsername: string = 'shibbirweb';
export const githubURL: string = `https://github.com/${githubUsername}`;
export const facebookURL: string = 'https://www.facebook.com/shibbirweb';
export const twitterURL: string = 'https://x.com/shibbirweb';

// SendMock: an open source project with its own repository and deploy, served
// from this domain under /sendmock/. Only its canonical addresses live here; the
// project card keeps its own links.
export const sendMockURL: string = `${siteURL}/sendmock/`;
export const sendMockSoftwareId: string = `${sendMockURL}#software`;
export const sendMockSitemapURL: string = `${sendMockURL}sitemap.xml`;
export const sendMockRepoURL: string = `${githubURL}/sendmock`;
export const sendMockDescription: string =
    'A single binary that catches email, SMS and payments from any app, shows them in a web UI and calls your webhooks.';
export const sendMockProgrammingLanguages: string[] = ['Rust', 'TypeScript'];

// contact form (public keys; the site is statically exported, so these ship to the client)
export const web3formsAccessKey: string =
    '91a6de0d-ce19-4432-bf0d-da3a9f3a84eb';
export const hcaptchaSiteKey: string = '50b2fe65-b00b-4b9e-ad62-3ba471098be2';

// json-ld
export const siteDatePublished: string = '2018-12-20T15:28:28+06:00';
export const jsonLdAlternateName: string = 'shibbirweb';
export const jsonLdKnowsAbout: string[] = [
    'Web Development',
    'PHP',
    'Laravel',
    'MySQL',
    'PostgreSQL',
    'Docker',
    'Git',
    'Next.js',
    'React',
    'TypeScript',
    'JavaScript',
    'HTML',
    'CSS',
    'Tailwind CSS',
    'Node.js',
    'Express.js',
    'REST APIs',
    'Redis',
    'Linux',
    'System Design',
    'Large Language Models',
    'Retrieval-Augmented Generation',
    'Vector Databases',
];
export const jsonLdDescription: string = `${siteName} is a Senior Full-Stack Software Engineer with over ${careerExperience} years of experience building scalable, high-performance web applications and backend systems. He works across modern JavaScript and TypeScript, Laravel, and RESTful APIs, ships with Docker and CI/CD, and is increasingly focused on AI engineering: large language models, retrieval-augmented generation (RAG), embeddings, and vector search. Currently at ${currentWorkplace}, he is committed to clean, maintainable code and reliable systems.`;
