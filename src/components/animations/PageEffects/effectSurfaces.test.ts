import { describe, expect, it } from 'vitest';
import {
    getEffectSurfaces,
    registerEffectSurface,
    type EffectSurface,
} from '@/components/animations/PageEffects/effectSurfaces';

function surfaceNamed(name: string): EffectSurface {
    return {
        element: { id: name } as unknown as HTMLElement,
        readPose: () => ({ offsetX: 0, offsetY: 0, rotationDegrees: 0 }),
        readShape: () => null,
    };
}

describe('effect surfaces', () => {
    it('lists a surface from when it is registered until it is unregistered', () => {
        const letter = surfaceNamed('letter');
        const unregister = registerEffectSurface(letter);

        expect(getEffectSurfaces().has(letter)).toBe(true);

        unregister();
        expect(getEffectSurfaces().has(letter)).toBe(false);
    });

    it('keeps every registered surface, and removes only the one asked', () => {
        const first = surfaceNamed('first');
        const second = surfaceNamed('second');
        const unregisterFirst = registerEffectSurface(first);
        const unregisterSecond = registerEffectSurface(second);

        expect([...getEffectSurfaces()]).toEqual(
            expect.arrayContaining([first, second])
        );

        unregisterFirst();
        expect(getEffectSurfaces().has(first)).toBe(false);
        expect(getEffectSurfaces().has(second)).toBe(true);

        unregisterSecond();
        expect(getEffectSurfaces().size).toBe(0);
    });

    it('does nothing when a surface is unregistered twice', () => {
        const kept = surfaceNamed('kept');
        const removed = surfaceNamed('removed');
        const unregisterKept = registerEffectSurface(kept);
        const unregisterRemoved = registerEffectSurface(removed);

        unregisterRemoved();
        unregisterRemoved();

        expect(getEffectSurfaces().has(kept)).toBe(true);
        unregisterKept();
    });
});
