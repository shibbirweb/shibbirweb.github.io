import TokenLine from '@/components/pages/common/TokenLine';
import type { TokenData } from '@/components/pages/common/TokenLine/types';
import UsesBlockLabel from '@/components/pages/uses/UsesBlockLabel';

interface UsesTokenGroupProps {
    label?: string;
    tags: TokenData[];
    /** Names the list when there is no visible label. */
    fallbackLabel: string;
}

/**
 * A labelled row of the slanted mono tags the project cards use for their stack.
 * The tags tint with the card's hue, one after another, when the card is hovered;
 * a tag that names a tool links to its official site. The comfortable size keeps
 * every tag at least 24px tall, a proper touch target for the linked ones.
 */
export default function UsesTokenGroup({
    label,
    tags,
    fallbackLabel,
}: UsesTokenGroupProps) {
    return (
        <div>
            {label && <UsesBlockLabel>{label}</UsesBlockLabel>}
            <TokenLine
                tokens={tags}
                label={label ?? fallbackLabel}
                size="comfortable"
                className="mt-2"
            />
        </div>
    );
}
