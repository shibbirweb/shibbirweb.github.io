import Link from 'next/link';
import { lockScrollSync } from '@/components/layout/scrollSyncLock';

const linkClassName =
    'focus-ring rounded-sm text-sky-700 underline decoration-current/40 underline-offset-2 hover:decoration-current dark:text-sky-400';

/**
 * A link in the terminal output: a client-side route for site paths, and a new
 * tab for anything off-site (mailto links open in place).
 */
export default function TerminalLink({
    text,
    href,
}: {
    text: string;
    href: string;
}) {
    if (href.startsWith('/')) {
        return (
            <Link
                href={href}
                className={linkClassName}
                onClick={() => {
                    if (href.includes('#')) {
                        lockScrollSync(1000);
                    }
                }}
            >
                {text}
            </Link>
        );
    }

    if (href.startsWith('mailto:')) {
        return (
            <a
                href={href}
                className={linkClassName}
            >
                {text}
            </a>
        );
    }

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
        >
            {text}
        </a>
    );
}
