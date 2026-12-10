import type { MouseEvent } from 'react';
import FolderIcon from '@/components/icons/folder';
import TrafficLights from '@/components/layout/MiniTerminal/TerminalWindow/TrafficLights';
import { terminalFolderName } from '@/components/layout/MiniTerminal/contents';

/**
 * macOS Terminal's title bar: a frosted grey bar (a denser tint over the same
 * glass as the window) with the traffic lights on the left
 * and the window title right after them, in the system font, led by the
 * working folder's icon as Terminal shows it. Double-clicking
 * the bar (outside the lights) toggles maximize, as on a Mac.
 */
export default function TerminalTitleBar({
    isMaximized,
    onClose,
    onMinimize,
    onToggleMaximize,
}: {
    isMaximized: boolean;
    onClose: () => void;
    onMinimize: () => void;
    onToggleMaximize: () => void;
}) {
    const onDoubleClick = (event: MouseEvent<HTMLDivElement>) => {
        if ((event.target as HTMLElement).closest('button')) {
            return;
        }
        onToggleMaximize();
    };

    return (
        <div
            onDoubleClick={onDoubleClick}
            className="flex h-7 shrink-0 items-center gap-2 border-b border-black/10 bg-[#ececec]/40 px-1.5 select-none dark:border-black/50 dark:bg-[#2c2c2c]/40"
        >
            <TrafficLights
                isMaximized={isMaximized}
                onClose={onClose}
                onMinimize={onMinimize}
                onToggleMaximize={onToggleMaximize}
            />
            <p
                aria-hidden
                className="flex min-w-0 items-center gap-1.5 font-[system-ui,-apple-system,BlinkMacSystemFont,sans-serif] text-[0.8125rem] font-semibold text-black/65 dark:text-white/55"
            >
                <FolderIcon className="size-3.5 shrink-0" />
                <span className="truncate">{terminalFolderName}</span>
            </p>
        </div>
    );
}
