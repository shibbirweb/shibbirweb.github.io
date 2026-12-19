import type { Theme } from '@/components/layout/ThemeToggle/theme';
import type { PageEffectChoice } from '@/components/animations/PageEffects/pageEffect';

/** One article the terminal can list, trimmed to what it shows. */
export interface TerminalArticle {
    title: string;
    href: string;
    /** Publication date as written in the frontmatter (YYYY-MM-DD). */
    date: string;
}

/** How a piece of output text is coloured. */
export type TerminalTone = 'default' | 'muted' | 'accent' | 'error' | 'heading';

/**
 * One inline piece of an output line: plain text, a link (internal, external or
 * mailto), or a command the visitor can click to run instead of typing it.
 */
export type TerminalSegment =
    | { type: 'text'; text: string; tone: TerminalTone }
    | { type: 'link'; text: string; href: string }
    | { type: 'command'; text: string; commandLine: string };

export type TerminalLine = TerminalSegment[];

/**
 * A side effect a command asks the terminal to carry out after printing its
 * output. Commands stay pure: they describe the effect, the session applies it.
 */
export type TerminalEffect =
    | { type: 'navigate'; href: string }
    | { type: 'theme'; theme: Theme }
    | { type: 'pageEffect'; pageEffect: PageEffectChoice }
    | { type: 'clear' }
    | { type: 'close' };

export interface CommandResult {
    lines: TerminalLine[];
    effect?: TerminalEffect;
}

/** The name, usage and description `help` lists for a command. */
export interface CommandSummary {
    name: string;
    usage: string;
    description: string;
}

/** What a command may read while it runs. */
export interface CommandContext {
    articles: TerminalArticle[];
    /** The theme on the page right now. */
    theme: Theme;
    /** The page effect showing right now (the visitor's choice, or the season's). */
    pageEffect: PageEffectChoice;
    /** Whether the visitor's device asks for reduced motion (no effect then moves). */
    prefersReducedMotion: boolean;
    /** The terminal's width in characters, like `$COLUMNS`; tables fit it. */
    columns: number;
    /** Command lines run so far, oldest first, including the current one. */
    history: string[];
    /** Every registered command, for `help`. */
    commands: CommandSummary[];
}

export interface TerminalCommand extends CommandSummary {
    /** Other names that run the same command (e.g. `cd` for `goto`). */
    aliases?: string[];
    run: (args: string[], context: CommandContext) => CommandResult;
}

/** One block of the transcript: the command line typed (if any) and its output. */
export interface TerminalEntry {
    id: number;
    commandLine?: string;
    /**
     * Lays the output out for a terminal `columns` wide. Called on every width
     * change, so tables re-fit when the window is resized or maximized, the
     * way a terminal reflows its scrollback.
     */
    layoutLines: (columns: number) => TerminalLine[];
}
