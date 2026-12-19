import {
    DirectionalLight,
    Group,
    HemisphereLight,
    Mesh,
    OrthographicCamera,
    Scene,
    SRGBColorSpace,
    Vector3,
    WebGLRenderer,
    type AnimationClip,
    type Bone,
    type Material,
    type Object3D,
    type Texture,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {
    cleanerFigureHeightMetres,
    cleanerWalkCycleMetres,
    cleanerTurnTowardViewerDegrees,
    snowCleanerModelUrls,
} from '@/components/animations/Snowfall/contents';
import { reachWithArm } from '@/components/animations/Snowfall/cleanerFigure/armReach';
import { bindClipPose } from '@/components/animations/Snowfall/cleanerFigure/clipPose';
import { createSnowPusher } from '@/components/animations/Snowfall/cleanerFigure/snowPusher';
import {
    createBeanie,
    createScarf,
} from '@/components/animations/Snowfall/cleanerFigure/winterClothes';

/** The 3D snow cleaner, drawn on his own canvas wherever he is on screen. */
export interface CleanerFigure {
    /**
     * Draws him with his feet at screen point (x, groundY), `heightPx` tall,
     * `walkedMetres` into his round (which sets where his stride is), working
     * at `effort` (0 an empty shovel, 1 a full, heavy load), facing the way
     * of `heading` (-1 walking left, 1 walking right).
     */
    render: (
        x: number,
        groundY: number,
        heightPx: number,
        walkedMetres: number,
        effort: number,
        heading: -1 | 1
    ) => void;
    hide: () => void;
    dispose: () => void;
}

/** The end of the snow pusher's handle, at his waist (metres; he faces +Z). */
const PUSHER_GRIP_END = new Vector3(-0.04, 0.98, 0.3);

/**
 * Where each hand holds the handle, as a share of the way from its grip end
 * (0) to the blade (1): one on the grip, one a little down the shaft.
 */
const RIGHT_HAND_ON_HANDLE = 0.05;
const LEFT_HAND_ON_HANDLE = 0.34;

/** Which way each elbow bends, from its shoulder: out to its side, down and back. */
const ELBOW_BEND = { sideways: 0.5, down: -0.6, back: -0.5 };

/**
 * His posture while pushing (radians): leaning in, eyes on the snow. With an
 * empty shovel he stands fairly upright; under a full load he bends hard into
 * it, head down, putting his weight behind the push.
 */
const SPINE_LEAN_LIGHT = 0.14;
const SPINE_LEAN_HEAVY = 0.42;
const HEAD_DIP_LIGHT = -0.12;
const HEAD_DIP_HEAVY = -0.3;

/** A slightly larger head reads younger: a boy rather than a man. */
const HEAD_SCALE = 1.1;

/** Where the knitwear sits on its bones (metres, in the bone's own space). */
const BEANIE_ON_HEAD = new Vector3(0, 0.15, -0.01);
const SCARF_ON_NECK = new Vector3(0, 0.035, 0);

/**
 * His canvas spans this many of his heights across and down, with his feet
 * this far across it from the side behind him (the right when he walks left)
 * and this many CSS px above its bottom: room for the shovel reaching ahead
 * and his body behind.
 */
const CANVAS_WIDTH_RATIO = 1.3;
const CANVAS_HEIGHT_RATIO = 1.2;
const FEET_FROM_BEHIND_SHARE = 0.28;
const FEET_ABOVE_BOTTOM_PX = 6;

const MAXIMUM_PIXEL_RATIO = 2;

interface LoadedFigure {
    figure: Object3D;
    walk: AnimationClip;
}

async function loadFigure(): Promise<LoadedFigure> {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const [figure, walk] = await Promise.all([
        loader.loadAsync(snowCleanerModelUrls.figure),
        loader.loadAsync(snowCleanerModelUrls.walk),
    ]);
    return { figure: figure.scene, walk: walk.animations[0] };
}

function findBones(root: Object3D): Record<string, Bone> {
    const bones: Record<string, Bone> = {};
    root.traverse((object) => {
        if ((object as Bone).isBone) {
            bones[object.name] = object as Bone;
        }
    });
    return bones;
}

function disposeScene(scene: Scene): void {
    scene.traverse((object) => {
        if (!(object as Mesh).isMesh) {
            return;
        }
        const mesh = object as Mesh;
        mesh.geometry.dispose();
        const materials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
        for (const material of materials) {
            for (const value of Object.values(material as Material)) {
                if ((value as Texture | null)?.isTexture) {
                    (value as Texture).dispose();
                }
            }
            material.dispose();
        }
    });
}

/**
 * Loads the snow cleaner (a CC0 human figure and its walk) and sets him up
 * on `canvas`: a knitted beanie and scarf, a snow pusher held ahead of him
 * with its blade on the ground, and lights. Each render poses his walk at the
 * point his distance walked has reached (so his feet never slide), leans him
 * into the push and bends his arms so both hands stay on the handle. Rejects
 * where WebGL is unavailable.
 */
export async function createCleanerFigure(
    canvas: HTMLCanvasElement
): Promise<CleanerFigure> {
    const renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'low-power',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, MAXIMUM_PIXEL_RATIO)
    );

    let loaded: LoadedFigure;
    try {
        loaded = await loadFigure();
    } catch (error) {
        renderer.dispose();
        throw error;
    }

    const scene = new Scene();
    scene.add(new HemisphereLight(0xdfe8ff, 0x605850, 1.5));
    const keyLight = new DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(-2, 4, 3);
    scene.add(keyLight);
    // A cool light from behind outlines him against a dark page.
    const rimLight = new DirectionalLight(0xbcd4ff, 1.6);
    rimLight.position.set(2, 3, -3);
    scene.add(rimLight);

    // He faces +Z in his own space; turned a quarter turn less a little, he
    // walks across the screen (left or right) a little toward the viewer.
    const holder = new Group();
    scene.add(holder);
    const quarterTurnToward =
        ((90 - cleanerTurnTowardViewerDegrees) * Math.PI) / 180;
    holder.add(loaded.figure);
    const { pusher, handlePoint } = createSnowPusher(PUSHER_GRIP_END);
    holder.add(pusher);

    const bones = findBones(loaded.figure);
    bones.head.scale.setScalar(HEAD_SCALE);
    const beanie = createBeanie();
    beanie.position.copy(BEANIE_ON_HEAD);
    bones.head.add(beanie);
    const scarf = createScarf();
    scarf.position.copy(SCARF_ON_NECK);
    bones.neck_01.add(scarf);

    const poseWalkAt = bindClipPose(loaded.walk, loaded.figure);
    const camera = new OrthographicCamera();
    camera.position.set(0, 0, 10);
    let canvasHeightPx = 0;
    let canvasHeading: -1 | 1 | 0 = 0;

    /** Where his feet sit across his canvas from its left (a share of its width). */
    const feetAcrossShare = (heading: -1 | 1) =>
        heading === -1 ? 1 - FEET_FROM_BEHIND_SHARE : FEET_FROM_BEHIND_SHARE;

    /**
     * Leans him into the push, as far as his `effort` calls for, and puts both
     * hands on the handle, over the walk.
     */
    const holdShovel = (effort: number) => {
        const lean =
            SPINE_LEAN_LIGHT + (SPINE_LEAN_HEAVY - SPINE_LEAN_LIGHT) * effort;
        bones.spine_01.rotateX(lean / 2);
        bones.spine_02.rotateX(lean / 2);
        bones.head.rotateX(
            HEAD_DIP_LIGHT + (HEAD_DIP_HEAVY - HEAD_DIP_LIGHT) * effort
        );
        holder.updateMatrixWorld(true);
        for (const [side, handleShare] of [
            ['r', RIGHT_HAND_ON_HANDLE],
            ['l', LEFT_HAND_ON_HANDLE],
        ] as const) {
            const shoulder = bones[`upperarm_${side}`].getWorldPosition(
                new Vector3()
            );
            const outward = side === 'r' ? -1 : 1;
            const pole = holder.localToWorld(
                holder
                    .worldToLocal(shoulder.clone())
                    .add(
                        new Vector3(
                            outward * ELBOW_BEND.sideways,
                            ELBOW_BEND.down,
                            ELBOW_BEND.back
                        )
                    )
            );
            reachWithArm(
                bones[`upperarm_${side}`],
                bones[`lowerarm_${side}`],
                bones[`hand_${side}`],
                handlePoint(handleShare),
                pole
            );
        }
    };

    /**
     * Sizes his canvas and camera for `heightPx`, keeping CSS px and metres
     * in step, and turns him to face the way of `heading`.
     */
    const fitToHeight = (heightPx: number, heading: -1 | 1) => {
        if (heightPx === canvasHeightPx && heading === canvasHeading) {
            return;
        }
        canvasHeightPx = heightPx;
        canvasHeading = heading;
        holder.rotation.y = heading * quarterTurnToward;
        const width = Math.round(heightPx * CANVAS_WIDTH_RATIO);
        const height = Math.round(heightPx * CANVAS_HEIGHT_RATIO);
        renderer.setSize(width, height);
        const pixelsPerMetre = heightPx / cleanerFigureHeightMetres;
        const feetX = width * feetAcrossShare(heading);
        camera.left = -feetX / pixelsPerMetre;
        camera.right = (width - feetX) / pixelsPerMetre;
        camera.top = (height - FEET_ABOVE_BOTTOM_PX) / pixelsPerMetre;
        camera.bottom = -FEET_ABOVE_BOTTOM_PX / pixelsPerMetre;
        camera.updateProjectionMatrix();
    };

    return {
        render: (x, groundY, heightPx, walkedMetres, effort, heading) => {
            fitToHeight(heightPx, heading);
            poseWalkAt(
                (walkedMetres / cleanerWalkCycleMetres) * loaded.walk.duration
            );
            holdShovel(effort);
            renderer.render(scene, camera);
            const width = Math.round(heightPx * CANVAS_WIDTH_RATIO);
            const height = Math.round(heightPx * CANVAS_HEIGHT_RATIO);
            const left = x - width * feetAcrossShare(heading);
            const top = groundY - (height - FEET_ABOVE_BOTTOM_PX);
            canvas.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
            canvas.dataset.visible = 'true';
        },
        hide: () => {
            canvas.dataset.visible = 'false';
        },
        dispose: () => {
            canvas.dataset.visible = 'false';
            disposeScene(scene);
            renderer.dispose();
            renderer.forceContextLoss();
        },
    };
}
