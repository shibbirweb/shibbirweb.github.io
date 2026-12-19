import { registerEffectSurface } from '@/components/animations/PageEffects/effectSurfaces';
import {
    drawInkMask,
    solidInkShape,
} from '@/components/pages/home/HeroArea/HeroName/inkMask';
import {
    leanDegrees,
    type SpringState,
} from '@/components/pages/home/HeroArea/HeroName/spring';

/**
 * Lets page effects touch the rubber letters (the winter effect's snow settles
 * on them): each letter is registered as an effect surface whose solid body is
 * its ink and whose pose is its spring (the same pull and lean
 * useRubberLetters writes to its transform), so whatever rests on a letter
 * rides along when it is dragged and is shaken off when it is flung. Returns
 * a function that unregisters them all.
 */
export function registerLetterEffectSurfaces(
    letters: HTMLElement[],
    readSpring: (letter: HTMLElement) => SpringState | undefined
): () => void {
    const unregisterAll = letters.map((letter) =>
        registerEffectSurface({
            element: letter,
            readPose: () => {
                const spring = readSpring(letter);
                if (!spring) {
                    return { offsetX: 0, offsetY: 0, rotationDegrees: 0 };
                }
                return {
                    offsetX: spring.x,
                    offsetY: spring.y,
                    rotationDegrees: leanDegrees(spring),
                };
            },
            readShape: () => {
                const mask = drawInkMask(letter);
                return mask ? solidInkShape(mask) : null;
            },
        })
    );
    return () => {
        for (const unregister of unregisterAll) {
            unregister();
        }
    };
}
