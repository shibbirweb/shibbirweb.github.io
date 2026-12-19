import {
    PropertyBinding,
    type AnimationClip,
    type Interpolant,
    type Object3D,
} from 'three';

interface TrackBinding {
    target: Object3D;
    property: 'position' | 'quaternion';
    interpolant: Interpolant;
}

/**
 * Binds `clip` to the bones under `root` and returns a function that poses
 * them as they are `time` seconds into the clip (looping).
 *
 * Unlike an AnimationMixer, which writes a bone only when its value changed
 * since the last frame, this writes every bone every time, so adjustments made
 * on top of the pose each frame (the cleaner's lean, his arms on the shovel)
 * never pile up. Scale tracks are left out, so a bone's scale set by hand (his
 * slightly larger head) is kept.
 */
export function bindClipPose(
    clip: AnimationClip,
    root: Object3D
): (time: number) => void {
    const bindings: TrackBinding[] = [];
    for (const track of clip.tracks) {
        const { nodeName, propertyName } = PropertyBinding.parseTrackName(
            track.name
        );
        const target = root.getObjectByName(nodeName);
        if (
            !target ||
            (propertyName !== 'position' && propertyName !== 'quaternion')
        ) {
            continue;
        }
        bindings.push({
            target,
            property: propertyName,
            // Linear: for a quaternion track this is a spherical blend
            // between keyframes, as the glTF walk is exported.
            interpolant: track.InterpolantFactoryMethodLinear(),
        });
    }

    return (time: number) => {
        const clipTime =
            ((time % clip.duration) + clip.duration) % clip.duration;
        for (const { target, property, interpolant } of bindings) {
            const value = interpolant.evaluate(clipTime);
            if (property === 'quaternion') {
                target.quaternion.fromArray(value);
            } else {
                target.position.fromArray(value);
            }
        }
    };
}
