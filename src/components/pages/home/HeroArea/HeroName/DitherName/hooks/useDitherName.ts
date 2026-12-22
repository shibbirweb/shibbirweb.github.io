import { RefObject, useEffect } from 'react';
import { startDitherName } from '@/components/pages/home/HeroArea/HeroName/DitherName/startDitherName';
import { rubberLetterSelector } from '@/components/pages/home/HeroArea/HeroName/hooks/useRubberLetters';

/**
 * Runs the hero name's hover dither (startDitherName) on `canvasRef`. It does
 * nothing until the pointer nears the name. With reduced motion the name always
 * stays plain type.
 */
export function useDitherName(canvasRef: RefObject<HTMLCanvasElement | null>) {
    useEffect(() => {
        const canvas = canvasRef.current;
        const stage = canvas?.closest<HTMLElement>('[data-hero-stage]');
        if (
            !canvas ||
            !stage ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }
        const letters = Array.from(
            stage.querySelectorAll<HTMLElement>(rubberLetterSelector)
        );
        const stopDither = startDitherName(canvas, stage, letters);
        return () => stopDither?.();
    }, [canvasRef]);
}
