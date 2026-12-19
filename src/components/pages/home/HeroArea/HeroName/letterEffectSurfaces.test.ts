// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getEffectSurfaces } from '@/components/animations/PageEffects/effectSurfaces';
import { registerLetterEffectSurfaces } from '@/components/pages/home/HeroArea/HeroName/letterEffectSurfaces';
import {
    leanDegrees,
    type SpringState,
} from '@/components/pages/home/HeroArea/HeroName/spring';

function sizedLetter(character: string, width: number, height: number) {
    const letter = document.createElement('span');
    letter.textContent = character;
    Object.defineProperty(letter, 'offsetWidth', { value: width });
    Object.defineProperty(letter, 'offsetHeight', { value: height });
    return letter;
}

/** The registered surface for `letter`. */
function surfaceOf(letter: HTMLElement) {
    const surface = [...getEffectSurfaces()].find(
        (candidate) => candidate.element === letter
    );
    if (!surface) {
        throw new Error('letter is not registered');
    }
    return surface;
}

describe('registerLetterEffectSurfaces', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('registers every letter until the returned function is called', () => {
        const letters = [sizedLetter('S', 20, 40), sizedLetter('h', 20, 40)];
        const unregister = registerLetterEffectSurfaces(
            letters,
            () => undefined
        );

        for (const letter of letters) {
            expect(surfaceOf(letter)).toBeDefined();
        }

        unregister();
        const registeredElements = [...getEffectSurfaces()].map(
            (surface) => surface.element
        );
        expect(registeredElements).not.toContain(letters[0]);
        expect(registeredElements).not.toContain(letters[1]);
    });

    it('poses a letter by its spring: its pull and its lean', () => {
        const letter = sizedLetter('b', 20, 40);
        const spring: SpringState = {
            x: 12,
            y: -5,
            velocityX: 30,
            velocityY: 0,
        };
        const unregister = registerLetterEffectSurfaces([letter], () => spring);

        expect(surfaceOf(letter).readPose()).toEqual({
            offsetX: 12,
            offsetY: -5,
            rotationDegrees: leanDegrees(spring),
        });
        unregister();
    });

    it('rests a letter with no spring yet', () => {
        const letter = sizedLetter('i', 20, 40);
        const unregister = registerLetterEffectSurfaces(
            [letter],
            () => undefined
        );

        expect(surfaceOf(letter).readPose()).toEqual({
            offsetX: 0,
            offsetY: 0,
            rotationDegrees: 0,
        });
        unregister();
    });

    it('gives a letter its ink as its solid shape', () => {
        const width = 2;
        const height = 2;
        const pixels = new Uint8ClampedArray(width * height * 4);
        // Ink in the bottom right pixel only.
        pixels[3 * 4 + 3] = 255;
        vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
            font: '',
            textBaseline: '',
            measureText: () => ({
                fontBoundingBoxAscent: 1,
                fontBoundingBoxDescent: 1,
            }),
            fillText: () => {},
            getImageData: () => ({ data: pixels }),
        } as unknown as CanvasRenderingContext2D);
        const letter = sizedLetter('r', width, height);
        const unregister = registerLetterEffectSurfaces(
            [letter],
            () => undefined
        );

        const shape = surfaceOf(letter).readShape();

        expect(shape?.width).toBe(width);
        expect(shape?.height).toBe(height);
        expect([...(shape?.solid ?? [])]).toEqual([0, 0, 0, 1]);
        unregister();
    });

    it('has no shape for a letter that cannot be drawn yet', () => {
        const letter = sizedLetter('r', 0, 0);
        const unregister = registerLetterEffectSurfaces(
            [letter],
            () => undefined
        );

        expect(surfaceOf(letter).readShape()).toBeNull();
        unregister();
    });
});
