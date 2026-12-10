import ExternalLinkIcon from '@/components/icons/external-link';
import type { UsesSpecData } from '@/components/pages/uses/types';

/**
 * A spec row's value: plain text, or a link to the part or tool's official site
 * with the same small external-link glyph the linked tags carry.
 */
export default function SpecValue({ spec }: { spec: UsesSpecData }) {
    if (!spec.href) {
        return spec.value;
    }

    return (
        <a
            href={spec.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${spec.value} website`}
            className="focus-ring hover:text-foreground inline-flex min-h-6 items-center gap-1.5 rounded-sm underline decoration-current/30 underline-offset-4 transition-colors hover:decoration-current"
        >
            {spec.value}
            <ExternalLinkIcon
                aria-hidden="true"
                className="size-3 opacity-60"
            />
        </a>
    );
}
