'use client';

import { useLoadDelayElapsed } from '@/components/animations/DeferredAnimations/hooks/useLoadDelayElapsed';
import {
    noPageEffect,
    pageEffectStartDelayMs,
} from '@/components/animations/PageEffects/contents';
import { effectComponents } from '@/components/animations/PageEffects/effectComponents';
import { usePageEffect } from '@/components/animations/PageEffects/hooks/usePageEffect';
import { usePrefersReducedMotion } from '@/components/animations/PageEffects/hooks/usePrefersReducedMotion';

/**
 * The page effect host. It only decides whether an effect should be showing:
 * it was chosen in the terminal this visit, or (with no choice) it is in its
 * months; the visitor's device does not ask for reduced motion (then no
 * effect ever shows, chosen or not); and the page has settled. Only then does
 * it render that effect, whose code is fetched at that moment, so a page with
 * no effect showing downloads none of it.
 */
export default function PageEffects() {
    const effect = usePageEffect();
    const prefersReducedMotion = usePrefersReducedMotion();
    const hasSettled = useLoadDelayElapsed(pageEffectStartDelayMs);

    if (effect === noPageEffect || prefersReducedMotion || !hasSettled) {
        return null;
    }
    const EffectComponent = effectComponents[effect];
    return <EffectComponent />;
}
