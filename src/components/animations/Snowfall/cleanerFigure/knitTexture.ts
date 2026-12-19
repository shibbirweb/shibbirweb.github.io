import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

/** Side of the square the knit pattern is drawn on, in texture px. */
const TEXTURE_SIZE = 64;

/**
 * A small knitted-wool pattern in `color`: rows of rib stitches, light down
 * each rib's middle and shaded between ribs, so a smooth shape reads as soft
 * knitwear rather than plastic. `ribs` runs the ribs across (`'vertical'`, as
 * up a beanie's crown) or along (`'horizontal'`, as round its folded cuff).
 * Drawn on a canvas at runtime, so it costs no image download.
 */
export function createKnitTexture(
    color: string,
    ribs: 'vertical' | 'horizontal',
    repeat: number
): CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = TEXTURE_SIZE;
    canvas.height = TEXTURE_SIZE;
    const context = canvas.getContext('2d');
    if (context) {
        context.fillStyle = color;
        context.fillRect(0, 0, TEXTURE_SIZE, TEXTURE_SIZE);
        const ribWidth = TEXTURE_SIZE / 8;
        for (let rib = 0; rib < 8; rib++) {
            const start = rib * ribWidth;
            const gradient =
                ribs === 'vertical'
                    ? context.createLinearGradient(
                          start,
                          0,
                          start + ribWidth,
                          0
                      )
                    : context.createLinearGradient(
                          0,
                          start,
                          0,
                          start + ribWidth
                      );
            gradient.addColorStop(0, 'rgba(0, 0, 0, 0.22)');
            gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.18)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
            context.fillStyle = gradient;
            if (ribs === 'vertical') {
                context.fillRect(start, 0, ribWidth, TEXTURE_SIZE);
            } else {
                context.fillRect(0, start, TEXTURE_SIZE, ribWidth);
            }
        }
        // Stitch rows: faint V-shaped loops along each rib.
        context.strokeStyle = 'rgba(0, 0, 0, 0.12)';
        context.lineWidth = 1;
        const stitch = TEXTURE_SIZE / 16;
        for (let row = 0; row < 16; row++) {
            for (let rib = 0; rib < 8; rib++) {
                const across = rib * ribWidth + ribWidth / 2;
                const along = row * stitch;
                context.beginPath();
                if (ribs === 'vertical') {
                    context.moveTo(across - ribWidth / 3, along);
                    context.lineTo(across, along + stitch * 0.8);
                    context.lineTo(across + ribWidth / 3, along);
                } else {
                    context.moveTo(along, across - ribWidth / 3);
                    context.lineTo(along + stitch * 0.8, across);
                    context.lineTo(along, across + ribWidth / 3);
                }
                context.stroke();
            }
        }
    }
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = RepeatWrapping;
    texture.repeat.set(repeat, 1);
    return texture;
}
