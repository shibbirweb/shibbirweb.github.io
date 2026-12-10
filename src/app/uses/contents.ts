import type {
    UsesChapterData,
    UsesSectionData,
} from '@/components/pages/uses/types';
import Cpu from '@/components/icons/cpu';
import Laptop from '@/components/icons/laptop';
import Keyboard from '@/components/icons/keyboard';
import Mouse from '@/components/icons/mouse';
import Speaker from '@/components/icons/speaker';
import Server from '@/components/icons/server';
import Cloud from '@/components/icons/cloud';
import Code from '@/components/icons/code';
import Bot from '@/components/icons/bot';
import Box from '@/components/icons/box';
import Wrench from '@/components/icons/wrench';

/** The page's intro line, read out after the h1 (not shown; see PageTopBar). */
export const usesIntro =
    'A field guide to my setup: the gear on my desk, the machines that run quietly in the rack, and the software I reach for every day.';

/** When the /uses page was last reviewed, shown in the badge on the breadcrumb row. */
export const usesLastUpdated = 'December 2026';

/**
 * The /uses page, grouped into chapters. Each chapter is a titled group of
 * cards, laid out like the home page project groups.
 */
export const usesChapters: UsesChapterData[] = [
    {
        id: 'desk',
        title: 'On the Desk',
        sections: [
            {
                title: 'Development Workstation',
                category: 'Daily driver',
                size: 'wide',
                Icon: Cpu,
                intro: 'My primary machine for software development, AI experimentation, and gaming.',
                blocks: [
                    {
                        kind: 'specs',
                        label: 'Tower',
                        specs: [
                            { label: 'CPU', value: '8-core AMD Ryzen' },
                            { label: 'GPU', value: 'NVIDIA GeForce RTX, 16GB' },
                            { label: 'Memory', value: '32GB DDR5' },
                            { label: 'Storage', value: '1TB NVMe SSD' },
                        ],
                    },
                    {
                        kind: 'specs',
                        label: 'Displays',
                        specs: [
                            { label: 'Primary', value: '24-inch IPS, 144Hz' },
                            { label: 'Secondary', value: '24-inch IPS, 100Hz' },
                        ],
                    },
                ],
            },
            {
                title: 'MacBook Pro',
                category: 'Laptop',
                Icon: Laptop,
                intro: 'A 14-inch MacBook Pro running macOS, with a few Mac-only tools of its own.',
                blocks: [
                    {
                        kind: 'specs',
                        specs: [
                            { label: 'Chip', value: 'Apple silicon' },
                            { label: 'Memory', value: '8GB unified memory' },
                            { label: 'Display', value: '14-inch Retina' },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'Mac tools',
                        tags: [
                            {
                                label: 'Laravel Herd',
                                href: 'https://herd.laravel.com',
                            },
                            { label: 'DBngin', href: 'https://dbngin.com' },
                            {
                                label: 'TablePlus',
                                href: 'https://tableplus.com',
                            },
                        ],
                    },
                ],
            },
            {
                title: 'Keyboards',
                category: 'Typing',
                Icon: Keyboard,
                blocks: [
                    {
                        kind: 'gear',
                        gear: [
                            {
                                name: 'Keychron K7',
                                description:
                                    'My daily driver for work. I love the low-profile design, portability, and comfortable typing experience during long development sessions.',
                            },
                            {
                                name: 'Royal Kludge R75',
                                description:
                                    'My favorite compact mechanical keyboard. The 75% layout, gasket mount, and hot-swappable switches make it a joy for both work and personal use.',
                            },
                        ],
                    },
                ],
            },
            {
                title: 'Mice',
                category: 'Pointer',
                Icon: Mouse,
                blocks: [
                    {
                        kind: 'gear',
                        gear: [
                            {
                                name: 'Logitech MX Master 3S',
                                description:
                                    "The best productivity mouse I've used. Excellent ergonomics, silent clicks, customizable buttons, and seamless multi-device support.",
                            },
                            {
                                name: 'A4TECH OP-730D',
                                description:
                                    'My backup mouse: a simple wired mouse with a 2X Click button. No batteries to charge and nothing to pair, so it is always ready to plug in.',
                            },
                        ],
                    },
                ],
            },
            {
                title: 'Audio',
                category: 'Desk audio',
                Icon: Speaker,
                blocks: [
                    {
                        kind: 'gear',
                        gear: [
                            {
                                name: 'Edifier R1280DBs',
                                description:
                                    'My desktop speakers for online meetings and technical talks. Clear at low volume, with Bluetooth and optical inputs for easy switching.',
                            },
                            {
                                name: 'Edifier T5 Subwoofer',
                                description:
                                    'Adds the low end the speakers cannot reach, so music, calls, and talks sound full without turning the volume up.',
                            },
                        ],
                    },
                ],
            },
        ],
    },
    {
        id: 'infrastructure',
        title: 'Home Lab & Cloud',
        sections: [
            {
                title: 'Home Lab',
                category: 'Self-hosted server',
                size: 'wide',
                Icon: Server,
                intro: 'One of my favorite projects is my self-hosted home lab, where I experiment with infrastructure, networking, virtualization, automation, and self-hosting technologies.',
                blocks: [
                    {
                        kind: 'specs',
                        label: 'Server',
                        specs: [
                            { label: 'CPU', value: '8-core AMD Ryzen' },
                            { label: 'Memory', value: '32GB DDR4' },
                            { label: 'Storage', value: '512GB NVMe SSD' },
                            {
                                label: 'Hypervisor',
                                value: 'Proxmox VE',
                                href: 'https://www.proxmox.com',
                            },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'Services',
                        tags: [
                            { label: 'Docker', href: 'https://www.docker.com' },
                            {
                                label: 'LXC Containers',
                                href: 'https://linuxcontainers.org',
                            },
                            { label: 'Jellyfin', href: 'https://jellyfin.org' },
                            { label: 'Radarr', href: 'https://radarr.video' },
                            { label: 'Sonarr', href: 'https://sonarr.tv' },
                            { label: 'Prowlarr', href: 'https://prowlarr.com' },
                            {
                                label: 'Bazarr',
                                href: 'https://www.bazarr.media',
                            },
                            {
                                label: 'qBittorrent',
                                href: 'https://www.qbittorrent.org',
                            },
                            { label: 'SFTPGo', href: 'https://sftpgo.com' },
                            { label: 'Pi-hole', href: 'https://pi-hole.net' },
                            {
                                label: 'Nginx Proxy Manager',
                                href: 'https://nginxproxymanager.com',
                            },
                            {
                                label: 'WireGuard',
                                href: 'https://www.wireguard.com',
                            },
                            {
                                label: 'WGDashboard',
                                href: 'https://wgdashboard.dev',
                            },
                        ],
                    },
                ],
            },
            {
                title: 'Cloud Infrastructure',
                category: 'VPS',
                Icon: Cloud,
                intro: 'Alongside my home lab, I maintain a cloud server that hosts public-facing services and securely connects to my home network.',
                blocks: [
                    {
                        kind: 'tags',
                        label: 'Platform',
                        tags: [
                            {
                                label: 'Hostinger VPS',
                                href: 'https://www.hostinger.com',
                            },
                            {
                                label: 'Ubuntu Server',
                                href: 'https://ubuntu.com/server',
                            },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'Services',
                        tags: [
                            { label: 'Docker', href: 'https://www.docker.com' },
                            {
                                label: 'Docker Compose',
                                href: 'https://docs.docker.com/compose/',
                            },
                            {
                                label: 'WireGuard VPN',
                                href: 'https://www.wireguard.com',
                            },
                            'Reverse Proxy',
                            {
                                label: 'Cloudflare Tunnel',
                                href: 'https://www.cloudflare.com',
                            },
                            'Personal APIs',
                            'Development environments',
                            'Self-hosted services',
                        ],
                    },
                ],
            },
            {
                title: 'Infrastructure & DevOps',
                category: 'Ops toolkit',
                size: 'full',
                Icon: Box,
                blocks: [
                    {
                        kind: 'tags',
                        tags: [
                            { label: 'Linux', href: 'https://www.kernel.org' },
                            {
                                label: 'Cloudflare',
                                href: 'https://www.cloudflare.com',
                            },
                            { label: 'Nginx', href: 'https://nginx.org' },
                            { label: 'Caddy', href: 'https://caddyserver.com' },
                            { label: 'SSH', href: 'https://www.openssh.org' },
                            'DNS Management',
                            'SSL/TLS',
                        ],
                    },
                ],
            },
        ],
    },
    {
        id: 'software',
        title: 'Software & Workflow',
        sections: [
            {
                title: 'Developer Tools',
                category: 'Everyday tools',
                size: 'wide',
                Icon: Wrench,
                blocks: [
                    {
                        kind: 'tags',
                        label: 'Editor',
                        tags: [
                            {
                                label: 'Visual Studio Code',
                                href: 'https://code.visualstudio.com',
                            },
                            { label: 'Cursor', href: 'https://cursor.com' },
                            {
                                label: 'PhpStorm',
                                href: 'https://www.jetbrains.com/phpstorm/',
                            },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'Package managers',
                        tags: [
                            { label: 'npm', href: 'https://www.npmjs.com' },
                            { label: 'pnpm', href: 'https://pnpm.io' },
                            { label: 'Bun', href: 'https://bun.sh' },
                            {
                                label: 'Composer',
                                href: 'https://getcomposer.org',
                            },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'API & local testing',
                        tags: [
                            {
                                label: 'Postman',
                                href: 'https://www.postman.com',
                            },
                            {
                                label: 'Bruno',
                                href: 'https://www.usebruno.com',
                            },
                            {
                                label: 'Requestly',
                                href: 'https://requestly.com',
                            },
                            {
                                label: 'SendMock',
                                href: 'https://shibbirweb.github.io/sendmock/',
                            },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'Terminal',
                        tags: [
                            {
                                label: 'Windows Terminal',
                                href: 'https://learn.microsoft.com/windows/terminal/',
                            },
                            {
                                label: 'PowerShell',
                                href: 'https://learn.microsoft.com/powershell/',
                            },
                            {
                                label: 'WSL',
                                href: 'https://learn.microsoft.com/windows/wsl/',
                            },
                            { label: 'iTerm2', href: 'https://iterm2.com' },
                            { label: 'Ghostty', href: 'https://ghostty.org' },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'Git & code review',
                        tags: [
                            { label: 'Git', href: 'https://git-scm.com' },
                            { label: 'GitHub', href: 'https://github.com' },
                            { label: 'GitLab', href: 'https://gitlab.com' },
                            {
                                label: 'Bitbucket',
                                href: 'https://bitbucket.org',
                            },
                            {
                                label: 'Nibtree',
                                href: 'https://github.com/shibbirweb/nibtree',
                                ariaLabel: 'Nibtree source on GitHub',
                            },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'Browser',
                        tags: [
                            {
                                label: 'Google Chrome',
                                href: 'https://www.google.com/chrome/',
                            },
                            {
                                label: 'Firefox',
                                href: 'https://www.firefox.com',
                            },
                        ],
                    },
                ],
            },
            {
                title: 'AI',
                category: 'Daily workflow',
                Icon: Bot,
                intro: 'AI has become part of my daily development workflow.',
                blocks: [
                    {
                        kind: 'tags',
                        label: 'Tools',
                        tags: [
                            { label: 'ChatGPT', href: 'https://chatgpt.com' },
                            {
                                label: 'Claude Code',
                                href: 'https://claude.com/product/claude-code',
                            },
                            {
                                label: 'Google Gemini',
                                href: 'https://gemini.google.com',
                            },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'Use cases',
                        tags: [
                            'Architecture discussions',
                            'Brainstorming',
                            'Documentation',
                            'Refactoring',
                            'Code reviews',
                            'Debugging',
                            'Learning new technologies',
                            'Rapid prototyping',
                        ],
                    },
                ],
            },
            {
                title: 'Development',
                category: 'Languages & frameworks',
                size: 'full',
                Icon: Code,
                blocks: [
                    {
                        kind: 'tags',
                        label: 'Languages',
                        tags: [
                            { label: 'PHP', href: 'https://www.php.net' },
                            {
                                label: 'TypeScript',
                                href: 'https://www.typescriptlang.org',
                            },
                            {
                                label: 'JavaScript (ES6+)',
                                href: 'https://developer.mozilla.org/docs/Web/JavaScript',
                            },
                            'SQL',
                            { label: 'Java', href: 'https://dev.java' },
                            { label: 'Kotlin', href: 'https://kotlinlang.org' },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'Frameworks',
                        tags: [
                            { label: 'Laravel', href: 'https://laravel.com' },
                            { label: 'Next.js', href: 'https://nextjs.org' },
                            { label: 'React', href: 'https://react.dev' },
                            { label: 'Vue.js', href: 'https://vuejs.org' },
                            { label: 'Nuxt.js', href: 'https://nuxt.com' },
                            {
                                label: 'Express.js',
                                href: 'https://expressjs.com',
                            },
                        ],
                    },
                    {
                        kind: 'tags',
                        label: 'Databases',
                        tags: [
                            {
                                label: 'PostgreSQL',
                                href: 'https://www.postgresql.org',
                            },
                            { label: 'MySQL', href: 'https://www.mysql.com' },
                            { label: 'SQLite', href: 'https://www.sqlite.org' },
                            {
                                label: 'Firebase Firestore',
                                href: 'https://firebase.google.com/products/firestore',
                            },
                            { label: 'Redis', href: 'https://redis.io' },
                            {
                                label: 'Qdrant (Vector Database)',
                                href: 'https://qdrant.tech',
                            },
                        ],
                    },
                ],
            },
        ],
    },
];

/** Every section across all chapters, in page order. */
export const usesSections: UsesSectionData[] = usesChapters.flatMap(
    (chapter) => chapter.sections
);
