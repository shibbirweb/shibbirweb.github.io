interface GearListProps {
    gear: { name: string; description: string }[];
}

/**
 * Named gear with a short note on why it earns a spot, rendered inside a /uses
 * card. Each item hangs off a slim rule in the card's own hue (--glow-a, set by
 * IndexCard), echoing the card's ribbon.
 */
export default function GearList({ gear }: GearListProps) {
    return (
        <ul className="flex flex-col gap-4">
            {gear.map((item) => (
                <li
                    key={item.name}
                    className="border-l-2 pl-3.5"
                    style={{
                        borderColor:
                            'color-mix(in oklab, var(--glow-a, var(--foreground)) 45%, transparent)',
                    }}
                >
                    <h4 className="text-sm font-semibold">{item.name}</h4>
                    <p className="text-foreground/70 mt-1 text-sm leading-relaxed">
                        {item.description}
                    </p>
                </li>
            ))}
        </ul>
    );
}
