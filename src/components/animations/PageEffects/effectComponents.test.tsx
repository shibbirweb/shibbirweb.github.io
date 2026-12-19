import { describe, expect, it, vi } from 'vitest';
import { pageEffectList } from '@/components/animations/PageEffects/contents';
import { effectComponents } from '@/components/animations/PageEffects/effectComponents';

// Each effect's own code must stay out of the page until it comes on, so the
// registry may hold only lazy components; importing it must not load them.
vi.mock('@/components/animations/Snowfall', () => {
    throw new Error('the winter effect was loaded up front');
});

describe('effectComponents', () => {
    it('has a component for every effect, and none besides', () => {
        expect(Object.keys(effectComponents).sort()).toEqual(
            pageEffectList.map((effect) => effect.name).sort()
        );
    });

    it('does not load any effect when the registry is imported', () => {
        for (const component of Object.values(effectComponents)) {
            expect(['function', 'object']).toContain(typeof component);
        }
    });
});
