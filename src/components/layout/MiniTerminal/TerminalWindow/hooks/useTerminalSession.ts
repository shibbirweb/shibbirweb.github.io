'use client';

import { useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type {
    TerminalArticle,
    TerminalEffect,
    TerminalEntry,
} from '@/components/layout/MiniTerminal/types';
import {
    runCommandLine,
    welcomeLines,
} from '@/components/layout/MiniTerminal/commands/registry';
import { useCommandHistory } from '@/components/layout/MiniTerminal/TerminalWindow/hooks/useCommandHistory';
import {
    applyTheme,
    getResolvedTheme,
    notifyThemeChange,
    storeTheme,
} from '@/components/layout/ThemeToggle/theme';
import { lockScrollSync } from '@/components/layout/scrollSyncLock';
import {
    choosePageEffect,
    getActivePageEffect,
} from '@/components/animations/PageEffects/pageEffect';
import { defaultTerminalColumns } from '@/components/layout/MiniTerminal/contents';

/**
 * The running terminal: the transcript of entries, the command history, and
 * `run`, which executes a command line, records its output, and carries out
 * the effect it asks for (navigate, switch theme or page effect, clear the
 * screen, close).
 * Commands are pure, so each entry keeps a layout function rather than fixed
 * lines: it re-runs the command with the context it first ran in and the
 * current width, so the output re-fits when the window resizes. Effects only
 * ever happen once, on the real run.
 */
export function useTerminalSession({
    articles,
    onClose,
}: {
    articles: TerminalArticle[];
    onClose: () => void;
}) {
    const router = useRouter();
    const nextEntryIdRef = useRef(1);
    const [entries, setEntries] = useState<TerminalEntry[]>(() => [
        { id: 0, layoutLines: () => welcomeLines() },
    ]);
    const { history, record, recallPrevious, recallNext } = useCommandHistory();

    const applyEffect = useCallback(
        (effect: TerminalEffect) => {
            if (effect.type === 'navigate') {
                // Hold the section -> URL sync off while the page glides to a
                // home section, as the navbar's section links do.
                if (effect.href.includes('#')) {
                    lockScrollSync(1000);
                }
                router.push(effect.href);
                return;
            }
            if (effect.type === 'theme') {
                storeTheme(effect.theme);
                applyTheme(effect.theme);
                notifyThemeChange();
                return;
            }
            if (effect.type === 'pageEffect') {
                choosePageEffect(effect.pageEffect);
                return;
            }
            if (effect.type === 'clear') {
                setEntries([]);
                return;
            }
            onClose();
        },
        [router, onClose]
    );

    const run = useCallback(
        (commandLine: string) => {
            const trimmed = commandLine.trim();
            if (trimmed !== '') {
                record(trimmed);
            }
            // Everything the command reads except the width, fixed as it was
            // when the command ran, so a later re-layout prints the same output.
            const context = {
                articles,
                theme: getResolvedTheme(),
                pageEffect: getActivePageEffect(),
                prefersReducedMotion: window.matchMedia(
                    '(prefers-reduced-motion: reduce)'
                ).matches,
                history: trimmed === '' ? history : [...history, trimmed],
            };
            const result = runCommandLine(trimmed, {
                ...context,
                columns: defaultTerminalColumns,
            });
            const entryId = nextEntryIdRef.current;
            nextEntryIdRef.current += 1;

            if (result.effect?.type !== 'clear') {
                setEntries((previous) => [
                    ...previous,
                    {
                        id: entryId,
                        commandLine: trimmed,
                        layoutLines: (columns) =>
                            runCommandLine(trimmed, { ...context, columns })
                                .lines,
                    },
                ]);
            }
            if (result.effect) {
                applyEffect(result.effect);
            }
        },
        [articles, history, record, applyEffect]
    );

    return { entries, run, recallPrevious, recallNext };
}
