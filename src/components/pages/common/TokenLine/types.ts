/**
 * One tag in a TokenLine: plain text, or a tag that links out (to a tool's
 * official site, say). `ariaLabel` names the link when the label alone is not
 * clear; it defaults to "<label> website".
 */
export type TokenData =
    | string
    | { label: string; href: string; ariaLabel?: string };

/** The text a token shows, whichever shape it has. */
export function tokenLabel(token: TokenData): string {
    if (typeof token === 'string') {
        return token;
    }

    return token.label;
}
