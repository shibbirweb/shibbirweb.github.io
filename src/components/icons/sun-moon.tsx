import type { Theme } from '@/components/layout/ThemeToggle/theme';
import { cn } from '@/utils/cn';
import { useId } from 'react';

// Geometry of the one shape in both states, in the 24x24 viewBox. The body
// circle is the sun's core or the moon's disc; the cutter circle is parked off
// the corner for the sun and slides over the disc to carve the moon's crescent.
const bodyRadius: Record<Theme, number> = { light: 4, dark: 9 };
const cutterCenter: Record<Theme, { x: number; y: number }> = {
    light: { x: 25, y: -1 },
    dark: { x: 18, y: 6 },
};
const cutterRadius = 7;
// The inner edge is clipped to the disc grown by half a stroke, so it reaches
// the outer edge of the disc's outline and the crescent tips close cleanly.
const strokeHalfWidth = 1;

// Changing r / cx / cy restarts these CSS transitions, so the shape glides
// between states; browsers that cannot transition SVG geometry just switch.
const morphTransition =
    'motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.4,0,0.2,1)]';

/**
 * One outline icon that morphs between a sun (light) and a crescent moon
 * (dark): the core grows into the disc, a cutter circle slides in to carve the
 * crescent (masking the disc's outline and drawing its own inner edge, clipped
 * to the disc), and the rays shrink and spin away. Matches the stroke style of
 * the other icons.
 */
export default function SunMoon({
    theme,
    className,
    ...rest
}: React.SVGProps<SVGSVGElement> & { theme: Theme }) {
    const shapeId = useId();
    const cutterMaskId = `${shapeId}-cutter-mask`;
    const bodyClipId = `${shapeId}-body-clip`;
    const radius = bodyRadius[theme];
    const cutter = cutterCenter[theme];
    const isMoon = theme === 'dark';

    return (
        <svg
            className={cn('size-5 overflow-visible', className)}
            {...rest}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <mask id={cutterMaskId}>
                    <rect
                        x="-4"
                        y="-4"
                        width="32"
                        height="32"
                        fill="white"
                        stroke="none"
                    />
                    <circle
                        cx={cutter.x}
                        cy={cutter.y}
                        r={cutterRadius}
                        fill="black"
                        stroke="none"
                        className={cn(
                            'motion-safe:transition-[cx,cy]',
                            morphTransition
                        )}
                    />
                </mask>
                <clipPath id={bodyClipId}>
                    <circle
                        cx="12"
                        cy="12"
                        r={radius + strokeHalfWidth}
                        className={cn(
                            'motion-safe:transition-[r]',
                            morphTransition
                        )}
                    />
                </clipPath>
            </defs>

            <circle
                cx="12"
                cy="12"
                r={radius}
                mask={`url(#${cutterMaskId})`}
                className={cn('motion-safe:transition-[r]', morphTransition)}
            />
            <circle
                cx={cutter.x}
                cy={cutter.y}
                r={cutterRadius}
                clipPath={`url(#${bodyClipId})`}
                className={cn(
                    'motion-safe:transition-[cx,cy]',
                    morphTransition
                )}
            />
            <path
                d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
                className={cn(
                    'origin-[12px_12px] motion-safe:transition-[opacity,scale,rotate]',
                    morphTransition,
                    isMoon
                        ? 'scale-50 rotate-45 opacity-0'
                        : 'scale-100 rotate-0 opacity-100'
                )}
            />
        </svg>
    );
}
