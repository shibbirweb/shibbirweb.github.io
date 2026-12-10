export interface ParsedCommandLine {
    /** The command name, lower-cased so `Help` and `HELP` both work. */
    name: string;
    args: string[];
}

/** Splits a typed command line into its command name and arguments. */
export function parseCommandLine(commandLine: string): ParsedCommandLine {
    const [name = '', ...args] = commandLine
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    return { name: name.toLowerCase(), args };
}
