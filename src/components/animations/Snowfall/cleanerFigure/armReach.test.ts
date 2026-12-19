import { Bone, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { reachWithArm } from '@/components/animations/Snowfall/cleanerFigure/armReach';

/**
 * An arm hanging straight up from the origin: an upper arm and a lower arm a
 * metre long each, ending in a hand.
 */
function straightArm() {
    const upperArm = new Bone();
    const lowerArm = new Bone();
    const hand = new Bone();
    lowerArm.position.set(0, 1, 0);
    hand.position.set(0, 1, 0);
    upperArm.add(lowerArm);
    lowerArm.add(hand);
    upperArm.updateMatrixWorld(true);
    return { upperArm, lowerArm, hand };
}

function worldPosition(bone: Bone): Vector3 {
    return bone.getWorldPosition(new Vector3());
}

describe('reachWithArm', () => {
    it('puts the hand on a target within reach', () => {
        const { upperArm, lowerArm, hand } = straightArm();
        const target = new Vector3(1.2, 0.8, 0);

        reachWithArm(upperArm, lowerArm, hand, target, new Vector3(0, 0, 1));

        expect(worldPosition(hand).distanceTo(target)).toBeLessThan(1e-6);
    });

    it('keeps the bones their length', () => {
        const { upperArm, lowerArm, hand } = straightArm();

        reachWithArm(
            upperArm,
            lowerArm,
            hand,
            new Vector3(0.5, 1.1, 0.4),
            new Vector3(0, 0, -1)
        );

        expect(
            worldPosition(upperArm).distanceTo(worldPosition(lowerArm))
        ).toBeCloseTo(1);
        expect(
            worldPosition(lowerArm).distanceTo(worldPosition(hand))
        ).toBeCloseTo(1);
    });

    it.each([new Vector3(0, 0, 1), new Vector3(0, 0, -1)])(
        'bends the elbow out toward the pole at %o',
        (pole) => {
            const { upperArm, lowerArm, hand } = straightArm();

            reachWithArm(
                upperArm,
                lowerArm,
                hand,
                new Vector3(1.2, 0.8, 0),
                pole
            );

            expect(worldPosition(lowerArm).dot(pole)).toBeGreaterThan(0.5);
        }
    );

    it('stretches toward a target out of reach without coming apart', () => {
        const { upperArm, lowerArm, hand } = straightArm();
        const target = new Vector3(5, 0, 0);

        reachWithArm(upperArm, lowerArm, hand, target, new Vector3(0, 0, 1));

        const handPosition = worldPosition(hand);
        expect(handPosition.length()).toBeGreaterThan(1.99);
        expect(handPosition.length()).toBeLessThanOrEqual(2 + 1e-6);
        expect(handPosition.clone().normalize().x).toBeGreaterThan(0.99);
    });
});
