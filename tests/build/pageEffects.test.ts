import { basename } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
    initialScriptUrls,
    listHtmlPages,
    listOutFiles,
    outExists,
    readAssetByUrl,
    readOut,
    readOutBuffer,
} from '@tests/build/helpers';

// Page effects (the winter snow) come on only in their months or from the
// terminal, after the page has settled, so they must cost a visitor nothing
// otherwise: no markup in the HTML, none of their code in the JavaScript a
// page loads up front, and nothing of theirs in the service worker's
// precache, which every install downloads in the background.

// Text only the effect code contains: the snow loop reads its colours from
// this custom property, and three.js (drawn only for the snow cleaner) names
// its renderer.
const EFFECT_CODE_MARKERS = {
    'winter snow loop': 'snowflake-fill',
    'three.js': 'WebGLRenderer',
};

const pages = listHtmlPages();

const scriptChunks = listOutFiles('_next/static/chunks').filter((file) =>
    file.endsWith('.js')
);

function chunksContaining(marker: string): string[] {
    return scriptChunks.filter((file) =>
        readOutBuffer(file).toString('utf8').includes(marker)
    );
}

describe('page effects', () => {
    it.each(pages)('%s ships no effect markup', (page) => {
        const html = readOut(page);

        expect(html).not.toContain('data-testid="snowfall"');
        expect(html).not.toContain('data-testid="snow-cleaner"');
    });

    it.each(pages)('%s does not load any effect code up front', (page) => {
        const initialCode = initialScriptUrls(page)
            .map((url) => readAssetByUrl(url).toString('utf8'))
            .join('\n');

        for (const [code, marker] of Object.entries(EFFECT_CODE_MARKERS)) {
            expect(initialCode.includes(marker), `${code} on ${page}`).toBe(
                false
            );
        }
    });

    it('ships the effect code as separate lazy chunks', () => {
        for (const [code, marker] of Object.entries(EFFECT_CODE_MARKERS)) {
            expect(chunksContaining(marker).length, code).toBeGreaterThan(0);
        }
    });

    it('keeps the effect code out of the service worker precache', () => {
        const serviceWorker = readOut('sw.js');

        for (const [code, marker] of Object.entries(EFFECT_CODE_MARKERS)) {
            for (const chunk of chunksContaining(marker)) {
                expect(
                    serviceWorker.includes(basename(chunk)),
                    `${code} in ${chunk}`
                ).toBe(false);
            }
        }
    });

    it('ships the snow cleaner models without precaching them', () => {
        expect(outExists('models/snow-cleaner/figure.glb')).toBe(true);
        expect(outExists('models/snow-cleaner/walk.glb')).toBe(true);
        expect(readOut('sw.js')).not.toContain('/models/');
    });
});
