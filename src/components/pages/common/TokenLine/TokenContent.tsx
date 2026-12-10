import ExternalLinkIcon from '@/components/icons/external-link';
import styles from '@/components/pages/common/TokenLine/TokenLine.module.css';
import type { TokenData } from '@/components/pages/common/TokenLine/types';

/**
 * What sits inside a token's <li>: the slanted face, wrapped in a link when the
 * token has one. The link is the unclipped outer box, so its focus ring is not
 * cut away by the face's clip-path, and a small external-link glyph marks it.
 */
export default function TokenContent({ token }: { token: TokenData }) {
    if (typeof token === 'string') {
        return <span className={styles.tokenFace}>{token}</span>;
    }

    return (
        <a
            href={token.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={token.ariaLabel ?? `${token.label} website`}
            className="focus-ring block rounded-sm"
        >
            <span className={styles.tokenFace}>
                {token.label}
                <ExternalLinkIcon
                    aria-hidden="true"
                    className="size-2.5 opacity-60"
                />
            </span>
        </a>
    );
}
