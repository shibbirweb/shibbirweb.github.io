/**
 * A compact external link with a small leading icon, opening in a new tab: the
 * footer links on the shared index cards (home page projects, /uses).
 */
interface IndexCardLinkProps {
    href: string;
    label: string;
    ariaLabel: string;
    Icon: React.ElementType;
}

export default function IndexCardLink({
    href,
    label,
    ariaLabel,
    Icon,
}: IndexCardLinkProps) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ariaLabel}
            className="focus-ring text-foreground/75 hover:text-foreground inline-flex min-h-8 items-center gap-1.5 rounded-sm transition-colors"
        >
            <Icon
                className="size-3.5"
                aria-hidden="true"
            />
            {label}
        </a>
    );
}
