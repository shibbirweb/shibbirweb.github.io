import {
    BoxGeometry,
    CylinderGeometry,
    Group,
    Mesh,
    MeshStandardMaterial,
    Quaternion,
    Vector3,
} from 'three';
import {
    cleanerBladeHeightMetres,
    cleanerBladeReachMetres,
} from '@/components/animations/Snowfall/contents';

/** The pusher's blade, in metres: as wide across him as it is, and its thickness. */
const BLADE_WIDTH = 0.55;
const BLADE_THICKNESS = 0.014;
/** How far the blade leans back from upright (radians), toward him. */
const BLADE_TILT = 0.2;
/** The steel wear strip along the blade's bottom edge. */
const STRIP_HEIGHT = 0.035;
/** Where the handle meets the blade's back, as a share of the blade's height. */
const HANDLE_MOUNT_SHARE = 0.55;
const HANDLE_RADIUS = 0.016;
const GRIP_LENGTH = 0.12;

const UP = new Vector3(0, 1, 0);

/**
 * A snow pusher in his own space (metres; he faces +Z, the ground at y 0): a
 * wide, nearly upright plastic blade whose steel-edged bottom scrapes the
 * ground `cleanerBladeReachMetres` ahead of his feet, on a wooden handle that
 * rises back to `gripEnd` at his waist. Built from simple shapes, so it needs
 * no model file. `handlePoint(share)` gives a point along the handle (0 at the
 * grip end, 1 where it meets the blade), for his hands.
 */
export function createSnowPusher(gripEnd: Vector3): {
    pusher: Group;
    handlePoint: (share: number) => Vector3;
} {
    const pusher = new Group();
    const plastic = new MeshStandardMaterial({
        color: 0x2c3e56,
        roughness: 0.55,
        metalness: 0,
    });
    const steel = new MeshStandardMaterial({
        color: 0x9aa3ab,
        roughness: 0.35,
        metalness: 0.7,
    });
    const wood = new MeshStandardMaterial({
        color: 0x8a5a35,
        roughness: 0.8,
        metalness: 0,
    });
    const rubber = new MeshStandardMaterial({
        color: 0x1d1d1d,
        roughness: 0.9,
        metalness: 0,
    });

    // The blade pivots about its bottom edge, which rests on the ground.
    const blade = new Group();
    blade.position.set(0, 0, cleanerBladeReachMetres);
    blade.rotation.x = -BLADE_TILT;
    pusher.add(blade);
    const plate = new Mesh(
        new BoxGeometry(BLADE_WIDTH, cleanerBladeHeightMetres, BLADE_THICKNESS),
        plastic
    );
    plate.position.y = cleanerBladeHeightMetres / 2;
    blade.add(plate);
    const strip = new Mesh(
        new BoxGeometry(
            BLADE_WIDTH + 0.01,
            STRIP_HEIGHT,
            BLADE_THICKNESS * 1.6
        ),
        steel
    );
    strip.position.y = STRIP_HEIGHT / 2;
    blade.add(strip);

    // The handle, from his grip down to the back of the blade.
    blade.updateMatrixWorld(true);
    const mount = blade.localToWorld(
        new Vector3(
            0,
            cleanerBladeHeightMetres * HANDLE_MOUNT_SHARE,
            -BLADE_THICKNESS
        )
    );
    const handleLength = gripEnd.distanceTo(mount);
    const handleDirection = mount.clone().sub(gripEnd).normalize();
    const handle = new Mesh(
        new CylinderGeometry(HANDLE_RADIUS, HANDLE_RADIUS, handleLength, 12),
        wood
    );
    handle.quaternion.copy(
        new Quaternion().setFromUnitVectors(UP, handleDirection)
    );
    handle.position.copy(gripEnd).add(mount).multiplyScalar(0.5);
    pusher.add(handle);
    const grip = new Mesh(
        new CylinderGeometry(
            HANDLE_RADIUS * 1.35,
            HANDLE_RADIUS * 1.35,
            GRIP_LENGTH,
            12
        ),
        rubber
    );
    grip.quaternion.copy(handle.quaternion);
    grip.position
        .copy(gripEnd)
        .add(handleDirection.clone().multiplyScalar(GRIP_LENGTH / 2));
    pusher.add(grip);

    return {
        pusher,
        handlePoint: (share) =>
            pusher.localToWorld(gripEnd.clone().lerp(mount, share)),
    };
}
