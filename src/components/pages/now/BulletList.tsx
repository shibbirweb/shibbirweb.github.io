/**
 * A plain list of items inside a /now card (reading list, goals). Each row hangs
 * off a slim rule in the card's own hue (--glow-a, set by IndexCard), echoing
 * the card's ribbon and the /uses GearList.
 */
export default function BulletList({ items }: { items: string[] }) {
    return (
        <ul className="flex flex-col gap-2.5">
            {items.map((item) => (
                <li
                    key={item}
                    className="text-foreground/80 border-l-2 pl-3.5 text-sm leading-relaxed"
                    style={{
                        borderColor:
                            'color-mix(in oklab, var(--glow-a, var(--foreground)) 45%, transparent)',
                    }}
                >
                    {item}
                </li>
            ))}
        </ul>
    );
}
