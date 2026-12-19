'use client';

import { useRef } from 'react';
import styles from '@/components/animations/Snowfall/Snowfall.module.css';
import { useSnowfallCanvas } from '@/components/animations/Snowfall/hooks/useSnowfallCanvas';

/**
 * The full-viewport canvas the snow falls on (it fades in once it is drawing),
 * and the small canvas the 3D snow cleaner is drawn on, which stays hidden
 * until he comes out to clear the ground at the foot of the page.
 */
export default function SnowfallCanvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const figureCanvasRef = useRef<HTMLCanvasElement>(null);
    const isSnowing = useSnowfallCanvas(canvasRef, figureCanvasRef);

    return (
        <>
            <canvas
                ref={canvasRef}
                aria-hidden="true"
                data-testid="snowfall"
                data-snowing={isSnowing}
                className={styles.canvas}
            />
            <canvas
                ref={figureCanvasRef}
                aria-hidden="true"
                data-testid="snow-cleaner"
                data-visible="false"
                className={styles.figure}
            />
        </>
    );
}
