'use client';

import { useRef } from 'react';
import styles from '@/components/pages/home/HeroArea/HeroName/DitherName/DitherName.module.css';
import { useDitherName } from '@/components/pages/home/HeroArea/HeroName/DitherName/hooks/useDitherName';

/**
 * The canvas over the hero name that dithers the letters around the pointer.
 * It never takes the pointer itself: the letters beneath stay grabbable.
 */
export default function DitherName() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useDitherName(canvasRef);

    return (
        <div
            aria-hidden
            className={styles.surface}
        >
            <canvas
                ref={canvasRef}
                className={styles.canvas}
            />
        </div>
    );
}
