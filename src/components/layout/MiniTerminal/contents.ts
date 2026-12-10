/** The `>` of the launcher tab's `>_` mark. */
export const promptSymbol = '>';

/** The visitor's login name on this "machine": everyone is a guest here. */
export const guestUserName = 'guest';

/** The window's accessible name. */
export const terminalTitle = 'Terminal';

/**
 * The working folder the title bar shows, after a folder icon as macOS
 * Terminal does.
 */
export const terminalFolderName = 'shibbir-portfolio';

/**
 * The zsh-style prompt before every command line, as macOS Terminal shows it:
 * the visitor is a guest signed in to Shibbir's machine.
 */
export const promptLabel = `${guestUserName}@shibbir ~ %`;

/** The width commands lay out for until the window has been measured. */
export const defaultTerminalColumns = 56;

/** The narrowest width commands are ever asked to fit. */
export const minimumTerminalColumns = 30;

/**
 * The terminal toggle, as in VS Code: Ctrl plus the backtick key. Matched by
 * physical key (`KeyboardEvent.code`), so it works on layouts where that key
 * types another character.
 */
export const terminalShortcutCode = 'Backquote';

/** The toggle as people read it (tooltip, `help`). */
export const terminalShortcutLabel = 'Ctrl+`';

/** The toggle in `aria-keyshortcuts` syntax, for assistive technology. */
export const terminalShortcutAriaKeys = 'Control+`';

/** How many of the latest articles the root layout hands the terminal. */
export const terminalArticleCount = 5;

/** Commands offered as one-click chips in the welcome message. */
export const suggestedCommands = ['about', 'skills', 'projects', 'contact'];

/** The most command lines kept in the recall history. */
export const maxHistoryLength = 50;

export interface GotoTarget {
    label: string;
    href: string;
}

/**
 * Where `goto` (and `cd`) can take the visitor, keyed by the name they type.
 * Home sections are hash links on `/`; the rest are pages.
 */
export const gotoTargets: Record<string, GotoTarget> = {
    home: { label: 'the home page', href: '/' },
    about: { label: 'About', href: '/#about' },
    skills: { label: 'Skills', href: '/#skills' },
    work: { label: 'Open Source', href: '/#work' },
    projects: { label: 'Open Source', href: '/#work' },
    contact: { label: 'Contact', href: '/#contact' },
    articles: { label: 'Articles', href: '/articles' },
    now: { label: 'Now', href: '/now' },
    uses: { label: 'Uses', href: '/uses' },
    resume: { label: 'Resume', href: '/resume' },
};

/** Arguments that `cd` treats as "go home", the way a shell does. */
export const homeDirectoryAliases = ['~', '/', '..'];
