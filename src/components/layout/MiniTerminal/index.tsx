'use client';

import { useRef } from 'react';
import type { TerminalArticle } from '@/components/layout/MiniTerminal/types';
import LauncherButton from '@/components/layout/MiniTerminal/LauncherButton';
import { LazyTerminalWindow } from '@/components/layout/MiniTerminal/lazyTerminalWindow';
import { useTerminalOpenState } from '@/components/layout/MiniTerminal/hooks/useTerminalOpenState';

/**
 * A small terminal docked to the right edge, where visitors type commands
 * (`help`, `about`, `skills`, `projects`, ...) answered from the site's own
 * data. The `>_` tab and the window are one object: the window grows out of the
 * tab and folds back into it. Only the tab ships with the page; the window's
 * code is fetched when the visitor first opens the terminal (click or shortcut
 * key), and stays mounted (folded away) after that.
 */
export default function MiniTerminal({
    articles,
}: {
    articles: TerminalArticle[];
}) {
    const launcherRef = useRef<HTMLButtonElement>(null);
    const { status, sessionKey, toggle, minimize, close } =
        useTerminalOpenState(launcherRef);

    return (
        <div className="print:hidden">
            <LauncherButton
                buttonRef={launcherRef}
                status={status}
                onToggle={toggle}
            />
            {sessionKey > 0 && (
                <LazyTerminalWindow
                    key={sessionKey}
                    articles={articles}
                    expanded={status === 'open'}
                    onMinimize={minimize}
                    onClose={close}
                />
            )}
        </div>
    );
}
