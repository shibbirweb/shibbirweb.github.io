'use client';

import { useEffect, useState, type RefObject } from 'react';
import { subscribe as subscribeToTheme } from '@/components/layout/ThemeToggle/theme';

/**
 * Runs the snowfall loop on the canvas, with the snow cleaner drawn on
 * `figureCanvasRef`'s canvas when he comes out. The loop's code is imported
 * only here, on first use, so it never weighs on the initial page JavaScript.
 * Returns `true` once flakes are being drawn, so the canvas can fade in.
 */
export function useSnowfallCanvas(
    canvasRef: RefObject<HTMLCanvasElement | null>,
    figureCanvasRef: RefObject<HTMLCanvasElement | null>
): boolean {
    const [isSnowing, setIsSnowing] = useState(false);

    useEffect(() => {
        let isCancelled = false;
        let stopSnowfall: (() => void) | undefined;
        let unsubscribeFromTheme: (() => void) | undefined;

        import('@/components/animations/Snowfall/startSnowfall').then(
            ({ startSnowfall }) => {
                const canvas = canvasRef.current;
                if (isCancelled || !canvas) {
                    return;
                }
                const snowfall = startSnowfall(canvas, figureCanvasRef.current);
                stopSnowfall = snowfall.stop;
                // Read the new colours a frame later, once the theme hook has
                // written the new data-theme to <html>.
                unsubscribeFromTheme = subscribeToTheme(() => {
                    window.requestAnimationFrame(snowfall.refreshColors);
                });
                setIsSnowing(true);
            }
        );

        return () => {
            isCancelled = true;
            stopSnowfall?.();
            unsubscribeFromTheme?.();
        };
    }, [canvasRef, figureCanvasRef]);

    return isSnowing;
}
