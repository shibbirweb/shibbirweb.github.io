import type { NowSectionData } from '@/components/pages/now/types';
import Briefcase from '@/components/icons/briefcase';
import Bot from '@/components/icons/bot';
import BookOpen from '@/components/icons/book-open';
import Server from '@/components/icons/server';
import Pencil from '@/components/icons/pencil';
import Book from '@/components/icons/book';
import Target from '@/components/icons/target';

export const nowMeta = {
    title: "What I'm Doing Now",
    subtitle:
        "A snapshot of what I'm currently building, learning, and focusing on.",
    lastUpdated: 'June 2026',
};

export const nowSections: NowSectionData[] = [
    {
        title: 'Work',
        category: 'Day job',
        column: 'major',
        Icon: Briefcase,
        intro: 'Currently working as a Senior Software Engineer, building scalable web applications and backend systems. My daily work focuses on:',
        blocks: [
            {
                kind: 'tags',
                tags: [
                    'Backend architecture',
                    'API development',
                    'Database optimization',
                    'Performance improvements',
                    'Code quality',
                    'Solving challenging engineering problems',
                ],
            },
        ],
    },
    {
        title: 'Learning',
        category: 'Studying',
        column: 'major',
        Icon: BookOpen,
        intro: "I'm currently investing time in becoming a stronger backend engineer. Topics I'm studying:",
        blocks: [
            {
                kind: 'tags',
                tags: [
                    'System Design',
                    'Distributed Systems',
                    'PostgreSQL Performance',
                    'Kubernetes',
                    'Event-Driven Architecture',
                    'Software Architecture',
                    'Scalable Backend Systems',
                ],
            },
        ],
    },
    {
        title: 'Writing',
        category: 'On the blog',
        column: 'major',
        Icon: Pencil,
        intro: 'Working on documenting what I learn. Topics I want to write about:',
        blocks: [
            {
                kind: 'tags',
                tags: [
                    'Backend Engineering',
                    'AI Development',
                    'Docker',
                    'Home Lab',
                    'Laravel',
                    'Next.js',
                    'System Design',
                    'Lessons learned from real-world projects',
                ],
            },
        ],
    },
    {
        title: 'Home Lab',
        category: 'Self-hosting',
        column: 'major',
        Icon: Server,
        intro: "I'm constantly experimenting with my self-hosted infrastructure. Current playground:",
        outro: 'I enjoy building infrastructure almost as much as building applications.',
        blocks: [
            {
                kind: 'tags',
                tags: [
                    'Proxmox',
                    'Docker',
                    'LXC Containers',
                    'Networking',
                    'WireGuard',
                    'Reverse Proxies',
                    'Cloud Infrastructure',
                ],
            },
        ],
    },
    {
        title: 'Building',
        category: 'AI experiments',
        column: 'minor',
        Icon: Bot,
        intro: 'Exploring practical AI applications. Current interests:',
        blocks: [
            {
                kind: 'tags',
                tags: [
                    'Large Language Models (LLMs)',
                    'Agentic AI',
                    'Retrieval-Augmented Generation (RAG)',
                    'Model Context Protocol (MCP)',
                    'Prompt Engineering',
                    'Embeddings',
                    'AI-assisted development',
                ],
            },
        ],
    },
    {
        title: 'Reading',
        category: 'Bookshelf',
        column: 'minor',
        Icon: Book,
        intro: 'Books currently on my reading list:',
        blocks: [
            {
                kind: 'list',
                items: [
                    'Designing Data-Intensive Applications',
                    'Clean Architecture',
                    'System Design Interview',
                    'Refactoring',
                ],
            },
        ],
    },
    {
        title: 'Goals',
        category: 'Long term',
        column: 'minor',
        Icon: Target,
        intro: 'Current goals include:',
        blocks: [
            {
                kind: 'list',
                items: [
                    'Become a world-class backend engineer',
                    'Master system design',
                    'Build production-ready AI applications',
                    'Contribute more to open source',
                    'Write consistently',
                    'Keep learning every day',
                ],
            },
        ],
    },
];

export const nowQuote = 'The best engineers never stop learning.';
