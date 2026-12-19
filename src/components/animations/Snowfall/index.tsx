'use client';

import SnowfallCanvas from '@/components/animations/Snowfall/SnowfallCanvas';

/**
 * The winter page effect: snow over the whole site, settling on the hero name
 * and the ground, with a cleaner who comes to clear it. The page effect host
 * (`PageEffects`) decides when it shows and loads this only then; it sits
 * above the content but below the navbar, and never catches a click.
 */
export default function Snowfall() {
    return <SnowfallCanvas />;
}
