'use client';

import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type RefObject,
} from 'react';
import { terminalShortcutCode } from '@/components/layout/MiniTerminal/contents';

/**
 * `open`: the window is expanded out of the launcher tab. `minimized`: folded
 * back into the tab with its session (output, typed text) kept. `closed`: folded
 * back with the session ended, so the next open starts fresh.
 */
export type TerminalStatus = 'closed' | 'open' | 'minimized';

/**
 * The terminal's status, plus the actions that move between states. Opening
 * from `closed` bumps `sessionKey`, which remounts the window with a clean
 * session; restoring from `minimized` keeps the mounted one. Ctrl+` (as in VS
 * Code) and the launcher tab toggle between open and minimized; the shortcut
 * works wherever focus is, even in a text field, since Ctrl keeps it from
 * typing anything. Nothing is remembered across page loads: every load starts
 * closed, like a first visit. Folding the window away hands focus back to
 * `launcherRef`.
 */
export function useTerminalOpenState(
    launcherRef: RefObject<HTMLElement | null>
) {
    const [status, setStatus] = useState<TerminalStatus>('closed');
    const [sessionKey, setSessionKey] = useState(0);
    const wasOpenRef = useRef(false);

    // Return focus to the tab once the window has folded away (the tab is
    // inert while the window is open, so this must wait for that render).
    useEffect(() => {
        if (status === 'open') {
            wasOpenRef.current = true;
            return;
        }
        if (wasOpenRef.current) {
            wasOpenRef.current = false;
            launcherRef.current?.focus();
        }
    }, [status, launcherRef]);

    const expand = useCallback(() => {
        if (status === 'closed') {
            setSessionKey((key) => key + 1);
        }
        setStatus('open');
    }, [status]);

    const minimize = useCallback(() => {
        setStatus('minimized');
    }, []);

    const close = useCallback(() => {
        setStatus('closed');
    }, []);

    const toggle = useCallback(() => {
        if (status === 'open') {
            minimize();
            return;
        }
        expand();
    }, [status, expand, minimize]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (
                event.code !== terminalShortcutCode ||
                !event.ctrlKey ||
                event.metaKey ||
                event.altKey ||
                event.shiftKey
            ) {
                return;
            }
            event.preventDefault();
            toggle();
        };
        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [toggle]);

    return { status, sessionKey, toggle, minimize, close };
}
