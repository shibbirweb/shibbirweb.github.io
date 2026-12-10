import type { TerminalTone } from '@/components/layout/MiniTerminal/types';

/** The text colour (and weight) for each output tone. */
export const toneClassNames: Record<TerminalTone, string> = {
    default: 'text-foreground/85',
    muted: 'text-foreground/65',
    accent: 'text-emerald-700 dark:text-emerald-400',
    error: 'text-rose-700 dark:text-rose-400',
    heading: 'text-foreground font-semibold',
};
