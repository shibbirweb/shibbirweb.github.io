'use client';

import { useCallback, useRef, useState } from 'react';
import { maxHistoryLength } from '@/components/layout/MiniTerminal/contents';

/**
 * The command lines run this session, plus shell-style recall:
 * `recallPrevious` walks back one line per Up press and `recallNext` walks
 * forward, returning an empty line once it passes the newest entry. Kept in
 * memory only, so closing the terminal or reloading the page starts fresh.
 */
export function useCommandHistory() {
    const [history, setHistory] = useState<string[]>([]);
    const recallIndexRef = useRef<number | null>(null);

    const record = useCallback((commandLine: string) => {
        recallIndexRef.current = null;
        setHistory((previous) =>
            [...previous, commandLine].slice(-maxHistoryLength)
        );
    }, []);

    const recallPrevious = useCallback((): string | null => {
        if (history.length === 0) {
            return null;
        }
        const current = recallIndexRef.current ?? history.length;
        const index = Math.max(0, current - 1);
        recallIndexRef.current = index;

        return history[index];
    }, [history]);

    const recallNext = useCallback((): string | null => {
        if (recallIndexRef.current === null) {
            return null;
        }
        const index = recallIndexRef.current + 1;
        if (index >= history.length) {
            recallIndexRef.current = null;
            return '';
        }
        recallIndexRef.current = index;

        return history[index];
    }, [history]);

    return { history, record, recallPrevious, recallNext };
}
