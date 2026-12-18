import { RefObject, useEffect } from 'react';
import { startDitherSignature } from '@/components/layout/Footer/SignatureDither/startDitherSignature';

// Build the dither a little before the footer scrolls into view: early enough
// that it is ready when the visitor arrives, late enough that it never adds to
// the page's own start-up work.
const PREPARE_MARGIN = '600px 0px';

/**
 * Runs the footer's dithered signature (startDitherSignature) on `canvasRef`,
 * but only once the footer nears the viewport, so rasterising the letters never
 * competes with hydrating the page. `surfaceRef` is the signature's box, which
 * the pointer lamp measures against and which takes the click and tap ripples.
 */
export function useDitherSignature(
    canvasRef: RefObject<HTMLCanvasElement | null>,
    surfaceRef: RefObject<HTMLElement | null>
) {
    useEffect(() => {
        const canvas = canvasRef.current;
        const surface = surfaceRef.current;
        if (!canvas || !surface) {
            return;
        }

        let stopDither: (() => void) | null = null;
        const start = () => {
            stopDither = startDitherSignature(canvas, surface);
        };
        if (typeof IntersectionObserver === 'undefined') {
            start();
            return () => stopDither?.();
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) {
                    return;
                }
                observer.disconnect();
                start();
            },
            { rootMargin: PREPARE_MARGIN }
        );
        observer.observe(canvas);

        return () => {
            observer.disconnect();
            stopDither?.();
        };
    }, [canvasRef, surfaceRef]);
}
