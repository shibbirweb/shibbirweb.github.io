import { cn } from '@/utils/cn';
import TrafficLightGlyph, {
    type TrafficLightKind,
} from '@/components/layout/MiniTerminal/TerminalWindow/TrafficLightGlyph';

/**
 * macOS's light colours: each dot's fill, its slightly darker edge, and the
 * dark tone of the same hue its glyph is drawn in.
 */
const lightClassNames: Record<
    TrafficLightKind,
    { dot: string; glyph: string }
> = {
    close: {
        dot: 'bg-[#FF5F57] ring-[#E0443E]',
        glyph: 'text-[#4D0000]',
    },
    minimize: {
        dot: 'bg-[#FEBC2E] ring-[#DEA123]',
        glyph: 'text-[#995700]',
    },
    zoom: {
        dot: 'bg-[#28C840] ring-[#1AAB29]',
        glyph: 'text-[#006500]',
    },
};

/**
 * One macOS window light: a 12px dot in a 20px button, so the dots sit 8px
 * apart as they do on a Mac. Its glyph shows while the lights are hovered or
 * one of them has keyboard focus, as on a Mac. Must sit inside a `group`.
 */
export default function TrafficLightButton({
    kind,
    label,
    onClick,
}: {
    kind: TrafficLightKind;
    label: string;
    onClick: () => void;
}) {
    const classNames = lightClassNames[kind];

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            title={label}
            className="focus-ring flex size-5 cursor-pointer items-center justify-center rounded-full"
        >
            <span
                className={cn(
                    'relative size-3 rounded-full ring-[0.5px] ring-inset',
                    classNames.dot
                )}
            >
                <TrafficLightGlyph
                    kind={kind}
                    className={cn(
                        'absolute inset-0 size-3 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100',
                        classNames.glyph
                    )}
                />
            </span>
        </button>
    );
}
