import type { Locator, Page } from '@playwright/test';
import { expect, test, waitForHydration } from '@tests/e2e/fixtures';

// The hero name is plain type until the pointer nears it, when the letters
// around the pointer thin into a fine dither of the page's own colour.

const HELD_LETTER = 8; // The "h" of Ahmed, with a straight stem to grab.

const nameCanvas = (page: Page) =>
    page.locator('[data-hero-stage] > [aria-hidden] > canvas');

/** How many dots a dither canvas shows, and the colour of the first. */
async function readDots(canvas: Locator) {
    return canvas.evaluate((element) => {
        const { width, height } = element as HTMLCanvasElement;
        const context = (element as HTMLCanvasElement).getContext('2d');
        if (!context || width === 0 || height === 0) {
            return { count: 0, red: null };
        }
        const { data } = context.getImageData(0, 0, width, height);
        let count = 0;
        let red: number | null = null;
        for (let offset = 0; offset < data.length; offset += 4) {
            if (data[offset + 3] > 0) {
                count++;
                red ??= data[offset];
            }
        }
        return { count, red };
    });
}

const countDots = async (canvas: Locator) => (await readDots(canvas)).count;

async function openHero(page: Page) {
    await page.goto('/');
    await waitForHydration(page);
    await page.evaluate(() => document.fonts.ready);
}

async function hoverName(page: Page) {
    const box = await page.locator('h1').boundingBox();
    if (!box) {
        throw new Error('the hero name has no box');
    }
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.5, {
        steps: 6,
    });
}

/** Moves the mouse down the letter's stem until it is over the ink. */
async function pointAtInk(page: Page, letter: Locator) {
    const box = await letter.boundingBox();
    if (!box) {
        throw new Error('the letter has no box');
    }
    const x = box.x + box.width * 0.16;
    for (let share = 0.3; share < 0.8; share += 0.05) {
        const y = box.y + box.height * share;
        await page.mouse.move(x, y);
        if ((await letter.getAttribute('data-ink')) !== null) {
            return { x, y };
        }
    }
    throw new Error('found no ink in the letter');
}

test.describe('hero name dither with a mouse', () => {
    test.skip(({ isMobile }) => isMobile, 'hover needs a mouse');

    test('is plain type until hovered, and again after', async ({ page }) => {
        await openHero(page);
        const canvas = nameCanvas(page);
        expect(await countDots(canvas)).toBe(0);

        await hoverName(page);
        await expect.poll(() => countDots(canvas)).toBeGreaterThan(0);

        await page.mouse.move(2, 2);
        await expect.poll(() => countDots(canvas)).toBe(0);
    });

    test('works outside the winter, with no snow on the page', async ({
        page,
    }) => {
        // The fixtures pin the date to July.
        await openHero(page);
        await hoverName(page);

        await expect.poll(() => countDots(nameCanvas(page))).toBeGreaterThan(0);
        await expect(page.getByTestId('snowfall')).toHaveCount(0);
    });

    for (const [from, to] of [
        ['light', 'dark'],
        ['dark', 'light'],
    ] as const) {
        test(`keeps to the page colour from ${from} to ${to}`, async ({
            page,
        }) => {
            await page.emulateMedia({ colorScheme: from });
            await openHero(page);
            await hoverName(page);
            const canvas = nameCanvas(page);
            await expect.poll(() => countDots(canvas)).toBeGreaterThan(0);

            await page.evaluate((theme) => {
                document.documentElement.dataset.theme = theme;
            }, to);

            // The light page is near white and the dark one near black.
            const isPageColor = async () => {
                const { red } = await readDots(canvas);
                if (red === null) {
                    return false;
                }
                return to === 'light' ? red > 230 : red < 20;
            };
            await expect.poll(isPageColor).toBe(true);
        });
    }

    test('stays on a held letter only while the mouse is in range', async ({
        page,
    }) => {
        await openHero(page);
        const letter = page.locator('[data-letter]').nth(HELD_LETTER);
        const start = await pointAtInk(page, letter);
        const letterCanvas = letter.locator('canvas');

        await page.mouse.down();
        await page.mouse.move(start.x + 30, start.y - 40, { steps: 5 });
        await expect(letterCanvas).toBeVisible();
        await expect.poll(() => countDots(letterCanvas)).toBeGreaterThan(0);

        await page.mouse.move(start.x + 420, start.y - 250, { steps: 8 });
        await expect(letter).toHaveAttribute('data-grabbed', '');
        await expect.poll(() => countDots(letterCanvas)).toBe(0);

        await page.mouse.up();
        await expect(letterCanvas).toHaveCount(0);
    });

    test('never shows with reduced motion', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await openHero(page);

        await hoverName(page);
        await page.waitForTimeout(500);

        expect(await countDots(nameCanvas(page))).toBe(0);
    });
});

test.describe('hero name dither on a touch screen', () => {
    test.skip(({ isMobile }) => !isMobile, 'touch only');

    test('sends a ring through the name on a tap, then clears', async ({
        page,
    }) => {
        await openHero(page);
        const box = await page.locator('h1').boundingBox();
        if (!box) {
            throw new Error('the hero name has no box');
        }

        await page.touchscreen.tap(
            box.x + box.width / 2,
            box.y + box.height / 2
        );

        const canvas = nameCanvas(page);
        await expect
            .poll(() => countDots(canvas), { intervals: [50] })
            .toBeGreaterThan(0);
        await expect.poll(() => countDots(canvas)).toBe(0);
    });
});
