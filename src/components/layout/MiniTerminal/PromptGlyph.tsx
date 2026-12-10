import { cn } from '@/utils/cn';
import { promptSymbol } from '@/components/layout/MiniTerminal/contents';

/**
 * The `>_` mark shared by the launcher tab and the window's title bar, so both
 * carry the same symbol in the same weight and spacing. `caretClassName` lets a
 * caller animate the `_` (the launcher blinks it on hover).
 */
export default function PromptGlyph({
    className,
    caretClassName,
}: {
    className?: string;
    caretClassName?: string;
}) {
    return (
        <span
            aria-hidden
            className={cn(
                'leading-none font-bold tracking-[-0.08em]',
                className
            )}
        >
            {promptSymbol}
            <span className={caretClassName}>_</span>
        </span>
    );
}
