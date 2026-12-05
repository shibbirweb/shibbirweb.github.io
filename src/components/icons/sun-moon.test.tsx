import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import SunMoon from '@/components/icons/sun-moon';
import type { Theme } from '@/components/layout/ThemeToggle/theme';

function renderIcon(theme: Theme) {
    const { container } = render(<SunMoon theme={theme} />);
    const svg = container.querySelector('svg') as SVGSVGElement;
    const mask = svg.querySelector('mask') as SVGMaskElement;
    const clipPath = svg.querySelector('clipPath') as SVGClipPathElement;
    const [body, cutter] = svg.querySelectorAll(':scope > circle');
    const rays = svg.querySelector(':scope > path') as SVGPathElement;
    return { svg, mask, clipPath, body, cutter, rays };
}

describe('SunMoon', () => {
    it('draws a small sun core with its rays for the light theme', () => {
        const { body, rays } = renderIcon('light');

        expect(body).toHaveAttribute('r', '4');
        expect(rays).toHaveClass('opacity-100', 'scale-100');
    });

    it('parks the cutter off the corner for the light theme', () => {
        const { cutter, mask } = renderIcon('light');

        expect(cutter).toHaveAttribute('cx', '25');
        expect(cutter).toHaveAttribute('cy', '-1');
        expect(mask.querySelector('circle')).toHaveAttribute('cx', '25');
    });

    it('grows the same circle into the moon disc and hides the rays for dark', () => {
        const { body, rays } = renderIcon('dark');

        expect(body).toHaveAttribute('r', '9');
        expect(rays).toHaveClass('opacity-0', 'scale-50');
    });

    it('slides the cutter over the disc to carve the crescent for dark', () => {
        const { cutter, mask } = renderIcon('dark');

        expect(cutter).toHaveAttribute('cx', '18');
        expect(cutter).toHaveAttribute('cy', '6');
        expect(mask.querySelector('circle')).toHaveAttribute('cx', '18');
        expect(mask.querySelector('circle')).toHaveAttribute('cy', '6');
    });

    it('clips the inner edge to the disc grown by half a stroke', () => {
        const { clipPath } = renderIcon('dark');

        expect(clipPath.querySelector('circle')).toHaveAttribute('r', '10');
    });

    it('wires the disc to its mask and the inner edge to its clip', () => {
        const { body, cutter, mask, clipPath } = renderIcon('dark');

        expect(body).toHaveAttribute('mask', `url(#${mask.id})`);
        expect(cutter).toHaveAttribute('clip-path', `url(#${clipPath.id})`);
    });

    it('gives every instance its own mask and clip ids', () => {
        const { container } = render(
            <>
                <SunMoon theme="light" />
                <SunMoon theme="dark" />
            </>
        );

        const maskIds = [...container.querySelectorAll('mask')].map(
            (mask) => mask.id
        );
        expect(new Set(maskIds).size).toBe(2);
    });

    it('animates only for visitors who allow motion', () => {
        const { body, cutter, rays } = renderIcon('light');

        for (const shape of [body, cutter, rays]) {
            const transitionClasses = [...shape.classList].filter((name) =>
                name.includes('transition')
            );
            expect(transitionClasses.length).toBeGreaterThan(0);
            for (const name of transitionClasses) {
                expect(name.startsWith('motion-safe:')).toBe(true);
            }
        }
    });

    it('passes props through to the svg', () => {
        const { container } = render(
            <SunMoon
                theme="light"
                aria-hidden="true"
                className="size-6"
            />
        );

        const svg = container.querySelector('svg');
        expect(svg).toHaveAttribute('aria-hidden', 'true');
        expect(svg).toHaveClass('size-6');
    });
});
