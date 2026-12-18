'use client';

import { useRef } from 'react';
import { cn } from '@/utils/cn';
import Shibbir from '@/components/icons/shibbir';
import { useDitherSignature } from '@/components/layout/Footer/SignatureDither/hooks/useDitherSignature';
import styles from '@/components/layout/Footer/SignatureDither/SignatureDither.module.css';

/**
 * The footer signature as an interactive ordered dither: the solid wordmark is
 * the paper, and a canvas stacked over it in the same grid cell redraws the
 * letters in dither pixels. The pointer carries a lamp that brightens the
 * pixels near it and a click or tap sends a ripple of light through them (see
 * startDitherSignature). Without JavaScript the solid wordmark shows alone.
 */
export default function SignatureDither() {
    const surfaceRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useDitherSignature(canvasRef, surfaceRef);

    return (
        <div
            ref={surfaceRef}
            className={cn(styles.surface, 'relative isolate grid w-full')}
        >
            <Shibbir
                aria-hidden
                className={styles.paper}
            />
            <canvas
                ref={canvasRef}
                aria-hidden
                className={styles.ditherCanvas}
            />
        </div>
    );
}
