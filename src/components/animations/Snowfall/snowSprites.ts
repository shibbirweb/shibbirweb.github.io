/** Side of the square a sprite is drawn on, in canvas px (scaled when drawn). */
const SPRITE_SIZE = 64;

/**
 * How a soft round sprite fades: solid out to `coreStop` (a share of its
 * radius), then feathered to nothing at the rim, passing through `edge` on the
 * way when one is given (a faint rim that keeps pale flakes readable on a pale
 * page).
 */
export interface SpriteShape {
    fill: string;
    edge: string | null;
    coreStop: number;
}

/**
 * Draws a soft, feathered dot once on its own small canvas, so each frame can
 * stamp it with `drawImage` (much cheaper than a blurred arc per flake). Real
 * snowflakes have no hard edge; this one fades out like one seen through the
 * air. Null where a canvas is unavailable.
 */
export function createSnowSprite(shape: SpriteShape): HTMLCanvasElement | null {
    const sprite = document.createElement('canvas');
    sprite.width = SPRITE_SIZE;
    sprite.height = SPRITE_SIZE;
    const context = sprite.getContext('2d');
    if (!context) {
        return null;
    }
    const centre = SPRITE_SIZE / 2;
    const gradient = context.createRadialGradient(
        centre,
        centre,
        0,
        centre,
        centre,
        centre
    );
    gradient.addColorStop(0, shape.fill);
    gradient.addColorStop(shape.coreStop, shape.fill);
    if (shape.edge) {
        gradient.addColorStop((shape.coreStop + 1) / 2, shape.edge);
    }
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
    return sprite;
}
