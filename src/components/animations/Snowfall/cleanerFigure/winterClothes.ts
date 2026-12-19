import {
    CylinderGeometry,
    Group,
    Mesh,
    MeshStandardMaterial,
    SphereGeometry,
    TorusGeometry,
} from 'three';
import { createKnitTexture } from '@/components/animations/Snowfall/cleanerFigure/knitTexture';

/**
 * The knitwear's colours: a plain off-white wool beanie with a slightly darker
 * folded cuff (everyday winter wear, nothing festive), and a mustard scarf.
 */
const BEANIE_WOOL = '#efede6';
const BEANIE_CUFF = '#c3bdb1';
const SCARF_MUSTARD = '#d9a520';

function knitwear(
    color: string,
    ribs: 'vertical' | 'horizontal',
    repeat: number
): MeshStandardMaterial {
    return new MeshStandardMaterial({
        map: createKnitTexture(color, ribs, repeat),
        roughness: 1,
        metalness: 0,
    });
}

/**
 * A plain knitted winter beanie for the head bone (metres, centred on the
 * crown): a soft wool crown, a little taller than round so it slouches like
 * knitwear, ribbed up its sides, above a folded, ribbed cuff. No pompom.
 */
export function createBeanie(): Group {
    const beanie = new Group();
    // A soft crown, taller than round and tipped back, slouches as wool does.
    const crown = new Mesh(
        new SphereGeometry(0.094, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
        knitwear(BEANIE_WOOL, 'vertical', 6)
    );
    crown.scale.y = 1.3;
    crown.rotation.x = -0.15;
    crown.position.set(0, 0.006, -0.008);
    beanie.add(crown);
    // The folded cuff, pulled down snug over the forehead and ears.
    const cuff = new Mesh(
        new CylinderGeometry(0.097, 0.099, 0.045, 32, 1, true),
        knitwear(BEANIE_CUFF, 'vertical', 10)
    );
    cuff.position.y = -0.008;
    beanie.add(cuff);
    return beanie;
}

/** A knitted scarf wrapped once around the neck bone. */
export function createScarf(): Group {
    const scarf = new Group();
    const loop = new Mesh(
        new TorusGeometry(0.098, 0.04, 12, 24),
        knitwear(SCARF_MUSTARD, 'horizontal', 8)
    );
    loop.rotation.x = Math.PI / 2;
    scarf.add(loop);
    return scarf;
}
