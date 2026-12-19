// Surfaces a page effect can touch, such as the hero name's letters (the
// winter effect's snow settles on them). A component registers its elements
// here; an effect, loaded only when it comes on, reads the registry every
// frame. Kept tiny and free of any effect's code, so registering costs the
// page almost nothing and future effects can use the same surfaces.

/**
 * How far a surface is pulled from where it rests: a translation in CSS px and
 * a lean in degrees, applied about the element's CSS transform origin.
 */
export interface EffectSurfacePose {
    offsetX: number;
    offsetY: number;
    rotationDegrees: number;
}

/**
 * Where a surface is solid: one entry per 1px of its box, row by row, 1 where
 * it has ink. Snow treats that ink as a solid body, as if the letters were
 * cut from steel: it rests on any edge facing up, slides down the sides, and
 * never passes through.
 */
export interface SurfaceShape {
    width: number;
    height: number;
    solid: Uint8Array;
}

export interface EffectSurface {
    element: HTMLElement;
    readPose: () => EffectSurfacePose;
    /** The element's solid shape, or null if it cannot be read yet. */
    readShape: () => SurfaceShape | null;
}

const surfaces = new Set<EffectSurface>();

/** Lets page effects touch `surface` until the returned function is called. */
export function registerEffectSurface(surface: EffectSurface): () => void {
    surfaces.add(surface);
    return () => {
        surfaces.delete(surface);
    };
}

export function getEffectSurfaces(): ReadonlySet<EffectSurface> {
    return surfaces;
}
