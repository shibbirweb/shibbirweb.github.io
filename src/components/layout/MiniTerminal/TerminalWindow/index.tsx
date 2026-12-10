'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import { cn } from '@/utils/cn';
import { monoTextClassName } from '@/components/pages/common/monoText';
import type { TerminalArticle } from '@/components/layout/MiniTerminal/types';
import { terminalTitle } from '@/components/layout/MiniTerminal/contents';
import TerminalTitleBar from '@/components/layout/MiniTerminal/TerminalWindow/TerminalTitleBar';
import TerminalEntryView from '@/components/layout/MiniTerminal/TerminalWindow/TerminalEntryView';
import TerminalPrompt from '@/components/layout/MiniTerminal/TerminalWindow/TerminalPrompt';
import { useTerminalSession } from '@/components/layout/MiniTerminal/TerminalWindow/hooks/useTerminalSession';
import { usePromptInput } from '@/components/layout/MiniTerminal/TerminalWindow/hooks/usePromptInput';
import { useScrollToLatest } from '@/components/layout/MiniTerminal/TerminalWindow/hooks/useScrollToLatest';
import { useFocusPromptOnClick } from '@/components/layout/MiniTerminal/TerminalWindow/hooks/useFocusPromptOnClick';
import {
    columnProbeLength,
    useTerminalColumns,
} from '@/components/layout/MiniTerminal/TerminalWindow/hooks/useTerminalColumns';
import { useDisclosure } from '@/components/layout/Navbar/hooks/useDisclosure';
import styles from '@/components/layout/MiniTerminal/TerminalWindow/TerminalWindow.module.css';

/**
 * The terminal window, styled after macOS Terminal: the title bar with traffic
 * lights, a frosted-glass body (see-through white, dark: near-black, over a
 * strong blur and saturation boost, like macOS window vibrancy), and the zsh
 * prompt inline at the end of the scrollback. Loaded lazily on first
 * open, it is docked at the launcher tab's spot and unfolds out of it (see the
 * module CSS); folded, it stays mounted but invisible and inert, so a minimized
 * session keeps its output and typed text. The green light maximizes it,
 * growing up and left from the same docked corner. A non-modal dialog: the
 * page stays usable behind it, Escape minimizes it, and the output is a polite
 * live log so screen readers hear each reply.
 */
export default function TerminalWindow({
    articles,
    expanded,
    onMinimize,
    onClose,
}: {
    articles: TerminalArticle[];
    /** Unfolded and in use; the prompt takes focus whenever this turns on. */
    expanded: boolean;
    onMinimize: () => void;
    onClose: () => void;
}) {
    const { open: isMaximized, toggle: toggleMaximized } = useDisclosure();
    const inputRef = useRef<HTMLInputElement>(null);
    const scrollbackRef = useRef<HTMLDivElement>(null);
    const columnProbeRef = useRef<HTMLSpanElement>(null);
    const columns = useTerminalColumns(scrollbackRef, columnProbeRef);
    const { entries, run, recallPrevious, recallNext } = useTerminalSession({
        articles,
        onClose,
    });
    const prompt = usePromptInput({ onRun: run, recallPrevious, recallNext });
    const focusPromptOnClick = useFocusPromptOnClick(inputRef);
    useScrollToLatest(scrollbackRef, entries.length, columns);

    useEffect(() => {
        if (expanded) {
            inputRef.current?.focus();
        }
    }, [expanded]);

    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (event.key === 'Escape') {
            event.stopPropagation();
            onMinimize();
        }
    };

    return (
        <section
            role="dialog"
            aria-modal="false"
            aria-label={terminalTitle}
            data-state={expanded ? 'open' : 'folded'}
            inert={!expanded}
            onKeyDown={onKeyDown}
            className={cn(
                styles.window,
                'text-foreground fixed right-0 bottom-6 left-2 z-40 flex h-[min(32rem,calc(100svh-6rem))] flex-col overflow-hidden rounded-l-[0.625rem] border border-r-0 border-black/20 bg-white/55 shadow-[0_1.5rem_4rem_-0.5rem_rgb(0_0_0/0.35),inset_0_1px_0_rgb(255_255_255/0.5)] backdrop-blur-2xl backdrop-saturate-[1.8] sm:left-auto sm:h-[min(28rem,calc(100svh-7rem))] sm:w-[28rem] dark:border-white/15 dark:bg-[#1e1e1e]/55 dark:shadow-[0_1.5rem_4rem_-0.5rem_rgb(0_0_0/0.55),inset_0_1px_0_rgb(255_255_255/0.12)]',
                isMaximized &&
                    'h-[calc(100svh-6rem)] sm:h-[calc(100svh-6rem)] sm:w-[min(56rem,calc(100vw-2rem))]'
            )}
        >
            <TerminalTitleBar
                isMaximized={isMaximized}
                onClose={onClose}
                onMinimize={onMinimize}
                onToggleMaximize={toggleMaximized}
            />
            <div
                ref={scrollbackRef}
                onMouseUp={focusPromptOnClick}
                className={cn(
                    monoTextClassName,
                    'relative grow cursor-text overflow-y-auto overscroll-contain px-2 py-1.5 text-[0.8125rem] leading-[1.2]'
                )}
            >
                <span
                    ref={columnProbeRef}
                    aria-hidden
                    className="pointer-events-none invisible absolute whitespace-pre"
                >
                    {'0'.repeat(columnProbeLength)}
                </span>
                <div
                    role="log"
                    aria-live="polite"
                    aria-label="Terminal output"
                >
                    {entries.map((entry) => (
                        <TerminalEntryView
                            key={entry.id}
                            entry={entry}
                            columns={columns}
                            onRunCommand={run}
                        />
                    ))}
                </div>
                <TerminalPrompt
                    inputRef={inputRef}
                    {...prompt}
                />
            </div>
        </section>
    );
}
