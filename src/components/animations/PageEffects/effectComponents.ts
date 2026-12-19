import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { PageEffectName } from '@/components/animations/PageEffects/pageEffect';

/**
 * Each page effect's component, loaded on demand: its code (and anything it
 * pulls in) is downloaded only when the effect comes on, never with the page.
 */
export const effectComponents: Record<PageEffectName, ComponentType> = {
    winter: dynamic(() => import('@/components/animations/Snowfall'), {
        ssr: false,
    }),
};
