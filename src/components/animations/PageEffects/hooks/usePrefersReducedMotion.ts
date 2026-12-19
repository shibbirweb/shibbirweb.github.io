'use client';

import { useEffect, useState } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Whether the visitor asks for reduced motion, kept up to date if they change
 * the setting. Starts `true` so nothing moves before the real value is known.
 */
export function usePrefersReducedMotion(): boolean {
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(true);

    useEffect(() => {
        const media = window.matchMedia(REDUCED_MOTION_QUERY);
        const sync = () => setPrefersReducedMotion(media.matches);
        sync();
        media.addEventListener('change', sync);
        return () => media.removeEventListener('change', sync);
    }, []);

    return prefersReducedMotion;
}
