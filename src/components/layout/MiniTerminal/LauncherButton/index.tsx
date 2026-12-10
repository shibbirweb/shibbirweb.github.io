import type { RefObject } from 'react';
import { cn } from '@/utils/cn';
import { monoTextClassName } from '@/components/pages/common/monoText';
import {
    terminalShortcutAriaKeys,
    terminalShortcutLabel,
} from '@/components/layout/MiniTerminal/contents';
import PromptGlyph from '@/components/layout/MiniTerminal/PromptGlyph';
import type { TerminalStatus } from '@/components/layout/MiniTerminal/hooks/useTerminalOpenState';
import styles from '@/components/layout/MiniTerminal/LauncherButton/LauncherButton.module.css';

const labelByStatus: Record<TerminalStatus, string> = {
    closed: 'Open terminal',
    minimized: 'Restore terminal',
    open: 'Terminal is open',
};

/**
 * The folded-away form of the terminal: a slim `>_` tab docked to the right
 * edge (only its left corners rounded, a hairline border, no fill). The window
 * grows out of this exact spot, so while it is open the tab fades out and goes
 * inert beneath it, and it fades back in as the window folds away. A minimized
 * session keeps a small emerald dot on the tab. On hover or focus the prompt
 * turns emerald and the `_` blinks like a caret. The tab is all that ships
 * with the page: the window's code is fetched only once it is clicked.
 */
export default function LauncherButton({
    buttonRef,
    status,
    onToggle,
}: {
    buttonRef: RefObject<HTMLButtonElement | null>;
    status: TerminalStatus;
    onToggle: () => void;
}) {
    const isOpen = status === 'open';
    const isMinimized = status === 'minimized';

    return (
        <button
            ref={buttonRef}
            type="button"
            onClick={onToggle}
            inert={isOpen}
            aria-label={labelByStatus[status]}
            aria-haspopup="dialog"
            aria-keyshortcuts={terminalShortcutAriaKeys}
            title={`Terminal (${terminalShortcutLabel})`}
            className={cn(
                styles.launcher,
                monoTextClassName,
                'focus-ring border-foreground/15 text-foreground/55 fixed right-0 bottom-6 z-40 flex h-9 w-7 cursor-pointer items-center justify-center rounded-l-lg border border-r-0 text-[0.8125rem] hover:text-emerald-600 focus-visible:text-emerald-600 motion-safe:transition-[color,opacity] motion-safe:duration-200 dark:hover:text-emerald-400 dark:focus-visible:text-emerald-400',
                isOpen && 'opacity-0',
                !isOpen && 'motion-safe:delay-150',
                isMinimized && 'text-emerald-600 dark:text-emerald-400'
            )}
        >
            <PromptGlyph caretClassName={styles.caret} />
            {isMinimized && (
                <span
                    aria-hidden
                    className="absolute top-1 left-1 size-1.5 rounded-full bg-emerald-500"
                />
            )}
        </button>
    );
}
