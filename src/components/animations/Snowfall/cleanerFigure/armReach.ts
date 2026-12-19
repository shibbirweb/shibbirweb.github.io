import { MathUtils, Quaternion, Vector3, type Bone } from 'three';

/**
 * Turns `bone` (whose child lies along its +Y) by the shortest rotation so the
 * child at `childWorld` moves to point at `targetWorld`.
 */
function aimBone(bone: Bone, childWorld: Vector3, targetWorld: Vector3): void {
    const boneWorld = bone.getWorldPosition(new Vector3());
    const current = childWorld.clone().sub(boneWorld).normalize();
    const desired = targetWorld.clone().sub(boneWorld).normalize();
    const turn = new Quaternion().setFromUnitVectors(current, desired);
    const boneWorldRotation = bone.getWorldQuaternion(new Quaternion());
    const parentWorldRotation = bone.parent
        ? bone.parent.getWorldQuaternion(new Quaternion())
        : new Quaternion();
    bone.quaternion.copy(
        parentWorldRotation.invert().multiply(turn.multiply(boneWorldRotation))
    );
    bone.updateMatrixWorld(true);
}

/**
 * Two-bone inverse kinematics for an arm: bends the upper and lower arm so the
 * hand reaches `target` (world space), with the elbow bending out toward
 * `pole`. Used to keep both of the cleaner's hands on the shovel's handle while
 * his walk swings everything else.
 */
export function reachWithArm(
    upperArm: Bone,
    lowerArm: Bone,
    hand: Bone,
    target: Vector3,
    pole: Vector3
): void {
    const shoulder = upperArm.getWorldPosition(new Vector3());
    const elbow = lowerArm.getWorldPosition(new Vector3());
    const wrist = hand.getWorldPosition(new Vector3());
    const upperLength = shoulder.distanceTo(elbow);
    const lowerLength = elbow.distanceTo(wrist);

    const towardTarget = target.clone().sub(shoulder);
    const distance = MathUtils.clamp(
        towardTarget.length(),
        0.01,
        (upperLength + lowerLength) * 0.999
    );
    const direction = towardTarget.normalize();
    const towardPole = pole.clone().sub(shoulder);
    const bendDirection = towardPole
        .sub(direction.clone().multiplyScalar(towardPole.dot(direction)))
        .normalize();
    const cosine =
        (upperLength ** 2 + distance ** 2 - lowerLength ** 2) /
        (2 * upperLength * distance);
    const elbowTarget = shoulder
        .clone()
        .add(direction.clone().multiplyScalar(upperLength * cosine))
        .add(
            bendDirection.multiplyScalar(
                upperLength * Math.sqrt(Math.max(0, 1 - cosine ** 2))
            )
        );

    aimBone(upperArm, elbow, elbowTarget);
    aimBone(lowerArm, hand.getWorldPosition(new Vector3()), target);
}
