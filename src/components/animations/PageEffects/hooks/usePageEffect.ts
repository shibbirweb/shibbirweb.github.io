'use client';

import { useEffect, useState } from 'react';
import { noPageEffect } from '@/components/animations/PageEffects/contents';
import {
    getActivePageEffect,
    subscribeToPageEffect,
    type PageEffectChoice,
} from '@/components/animations/PageEffects/pageEffect';

/**
 * The page effect showing now (the one chosen in the terminal this visit, or
 * the season's), kept up to date when it is switched. The site is a static
 * export, so the season cannot be decided at build time: this starts with
 * none (matching the server markup) and reads the choice and the date after
 * mount.
 */
export function usePageEffect(): PageEffectChoice {
    const [effect, setEffect] = useState<PageEffectChoice>(noPageEffect);

    useEffect(() => {
        setEffect(getActivePageEffect());
        return subscribeToPageEffect(() => setEffect(getActivePageEffect()));
    }, []);

    return effect;
}
