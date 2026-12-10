import type { UsesSpecData } from '@/components/pages/uses/types';
import UsesBlockLabel from '@/components/pages/uses/UsesBlockLabel';
import SpecValue from '@/components/pages/uses/SpecValue';
import { monoTextClassName } from '@/components/pages/common/monoText';
import { cn } from '@/utils/cn';

interface SpecListProps {
    label?: string;
    specs: UsesSpecData[];
}

/**
 * A section's hardware rundown as a compact datasheet: one row per part, a muted
 * mono label in a fixed column and the part beside it, split by hairline rules
 * like the project cards' link footer. Values are left-aligned against the label
 * column, so a long part name wraps cleanly under itself. The rows flow into
 * columns with auto-fill against the card's own width (not a viewport
 * breakpoint), so a wide card shows two columns while a compact card keeps one.
 */
export default function SpecList({ label, specs }: SpecListProps) {
    return (
        <div>
            {label && <UsesBlockLabel>{label}</UsesBlockLabel>}
            <dl className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-x-8">
                {specs.map((spec) => (
                    <div
                        key={spec.label}
                        className="border-foreground/10 grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-3 border-b py-2"
                    >
                        <dt
                            className={cn(
                                monoTextClassName,
                                'text-foreground/65 text-[11px] tracking-wider uppercase'
                            )}
                        >
                            {spec.label}
                        </dt>
                        <dd className="text-foreground/85 text-sm leading-snug">
                            <SpecValue spec={spec} />
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
