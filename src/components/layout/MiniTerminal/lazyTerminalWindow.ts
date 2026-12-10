import dynamic from 'next/dynamic';

/**
 * The terminal window, split into its own chunk: every page ships only the
 * small `>_` launcher tab, and the window's code (commands, tables, styles) is
 * fetched the first time it is rendered, which is when the visitor opens the
 * terminal. Browser-only: it reads sessionStorage as it mounts.
 */
export const LazyTerminalWindow = dynamic(
    () => import('@/components/layout/MiniTerminal/TerminalWindow'),
    { ssr: false }
);
