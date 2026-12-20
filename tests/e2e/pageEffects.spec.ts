import type { Page } from '@playwright/test';
import { expect, test, waitForHydration } from '@tests/e2e/fixtures';

// The winter effect comes on by itself in December and January, 5 seconds
// after the page loads, and the terminal's `effect` command switches it for
// the rest of the visit (a refresh goes back to the calendar). A device that
// asks for reduced motion never gets it. The fixtures start the browser's
// clock on a fixed day (mid-July unless a test picks another with
// `test.use({ today })`), so the result never depends on when CI runs.

/** Mid-month in each month of the year, and whether it snows then. */
const MONTHS = [
    { name: 'January', today: new Date('2027-01-15T12:00:00'), snows: true },
    { name: 'February', today: new Date('2026-02-15T12:00:00'), snows: false },
    { name: 'March', today: new Date('2026-03-15T12:00:00'), snows: false },
    { name: 'April', today: new Date('2026-04-15T12:00:00'), snows: false },
    { name: 'May', today: new Date('2026-05-15T12:00:00'), snows: false },
    { name: 'June', today: new Date('2026-06-15T12:00:00'), snows: false },
    { name: 'July', today: new Date('2026-07-15T12:00:00'), snows: false },
    { name: 'August', today: new Date('2026-08-15T12:00:00'), snows: false },
    {
        name: 'September',
        today: new Date('2026-09-15T12:00:00'),
        snows: false,
    },
    { name: 'October', today: new Date('2026-10-15T12:00:00'), snows: false },
    {
        name: 'November',
        today: new Date('2026-11-15T12:00:00'),
        snows: false,
    },
    { name: 'December', today: new Date('2026-12-15T12:00:00'), snows: true },
];

const DECEMBER = new Date('2026-12-15T12:00:00');
const JULY = new Date('2026-07-15T12:00:00');

// Past the 5 second hold after load that every page effect waits out.
const SETTLE_MS = 6_000;

// Time allowed a test that simulates minutes of snowfall: the frames run
// about three times faster than real time, so a few minutes of snow takes
// most of one on a quick machine, and more on a busy CI runner.
const SNOWFALL_TEST_TIMEOUT_MS = 180_000;

// Text only the snow loop's lazy chunk contains (it reads its colours from
// this custom property), used to tell whether its code was downloaded.
const SNOW_CODE_MARKER = 'snowflake-fill';

function snow(page: Page) {
    return page.getByTestId('snowfall');
}

function prompt(page: Page) {
    return page.getByRole('textbox', { name: 'Command' });
}

/**
 * Opens the home page and waits until effects may start. The fixtures' clock
 * flows in real time until runFor skips it ahead, so the page hydrates
 * normally before the hold is fast-forwarded.
 */
async function openSettled(page: Page, path = '/') {
    await page.goto(path);
    await waitForHydration(page);
    await page.clock.runFor(SETTLE_MS);
}

/** Records every script whose code holds the snow loop. */
function recordSnowCode(page: Page): string[] {
    const snowCode: string[] = [];
    page.on('response', async (response) => {
        if (response.request().resourceType() !== 'script') {
            return;
        }
        const body = await response.text().catch(() => '');
        if (body.includes(SNOW_CODE_MARKER)) {
            snowCode.push(response.url());
        }
    });
    return snowCode;
}

/** Records every request for the snow cleaner's 3D models. */
function recordModelRequests(page: Page): string[] {
    const modelRequests: string[] = [];
    page.on('request', (request) => {
        if (request.url().includes('/models/')) {
            modelRequests.push(request.url());
        }
    });
    return modelRequests;
}

async function runInTerminal(page: Page, commandLine: string) {
    if (!(await prompt(page).isVisible())) {
        await page.getByRole('button', { name: 'Open terminal' }).click();
        await expect(prompt(page)).toBeFocused();
    }
    await prompt(page).fill(commandLine);
    await prompt(page).press('Enter');
}

async function expectSnowing(page: Page) {
    await expect(snow(page)).toHaveAttribute('data-snowing', 'true');
}

for (const month of MONTHS.filter((candidate) => candidate.snows)) {
    test.describe(`in ${month.name}`, () => {
        test.use({ today: month.today });

        test('snows, once the page has settled, without catching clicks', async ({
            page,
        }) => {
            const snowCode = recordSnowCode(page);
            await page.goto('/');
            await waitForHydration(page);

            await expect(snow(page)).toHaveCount(0);
            expect(snowCode).toEqual([]);

            await page.clock.runFor(SETTLE_MS);

            await expectSnowing(page);
            await expect(snow(page)).toHaveAttribute('aria-hidden', 'true');
            await expect(snow(page)).toHaveCSS('pointer-events', 'none');
            await expect(page.getByTestId('snow-cleaner')).toHaveCSS(
                'pointer-events',
                'none'
            );
            expect(snowCode.length).toBeGreaterThan(0);
        });
    });
}

for (const month of MONTHS.filter((candidate) => !candidate.snows)) {
    test.describe(`in ${month.name}`, () => {
        test.use({ today: month.today });

        test('does not snow, nor download any of it', async ({ page }) => {
            const snowCode = recordSnowCode(page);
            const modelRequests = recordModelRequests(page);
            await openSettled(page);

            // A terminal round trip gives the effect time to have come on
            // had it been going to.
            await runInTerminal(page, 'effect');
            await expect(page.getByRole('log')).toContainText(
                'Current effect: none'
            );

            await expect(snow(page)).toHaveCount(0);
            expect(snowCode).toEqual([]);
            expect(modelRequests).toEqual([]);
        });
    });
}

test.describe('the effect command, outside winter', () => {
    test.use({ today: JULY });

    test('brings the snow in on request, downloading it only then', async ({
        page,
    }) => {
        const snowCode = recordSnowCode(page);
        await openSettled(page);
        expect(snowCode).toEqual([]);

        await runInTerminal(page, 'effect winter');

        await expect(page.getByRole('log')).toContainText(
            'Effect set to winter'
        );
        await expectSnowing(page);
        await expect.poll(() => snowCode.length).toBeGreaterThan(0);
    });

    test('keeps the choice across pages, and forgets it on refresh', async ({
        page,
    }) => {
        await openSettled(page);
        await runInTerminal(page, 'effect winter');
        await expectSnowing(page);

        await runInTerminal(page, 'goto uses');
        await expect(page).toHaveURL(/\/uses\/?$/);
        await expectSnowing(page);

        await page.reload();
        await waitForHydration(page);
        await page.clock.runFor(SETTLE_MS);

        await expect(snow(page)).toHaveCount(0);
    });
});

test.describe('the effect command, in winter', () => {
    test.use({ today: DECEMBER });

    test('shows the current effect and the choices', async ({ page }) => {
        await openSettled(page);

        await runInTerminal(page, 'effect');

        const log = page.getByRole('log');
        await expect(log).toContainText('Current effect: winter');
        await expect(log).toContainText('effect winter');
        await expect(log).toContainText('effect none');
    });

    test('clears the snow away, until a refresh', async ({ page }) => {
        await openSettled(page);
        await expectSnowing(page);

        await runInTerminal(page, 'effect none');

        await expect(snow(page)).toHaveCount(0);

        await page.reload();
        await waitForHydration(page);
        await page.clock.runFor(SETTLE_MS);

        await expectSnowing(page);
    });
});

test.describe('reduced motion, in winter', () => {
    test.use({ today: DECEMBER });

    test('never snows, even when asked for in the terminal', async ({
        page,
    }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        const snowCode = recordSnowCode(page);
        await openSettled(page);

        await expect(snow(page)).toHaveCount(0);

        await runInTerminal(page, 'effect winter');

        await expect(page.getByRole('log')).toContainText(
            'asks for reduced motion'
        );
        await expect(snow(page)).toHaveCount(0);
        expect(snowCode).toEqual([]);
    });
});

/** Scrolls to the foot of the page, where the ground snow lies. */
async function toFootOfPage(page: Page) {
    await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight)
    );
}

function snowCleaner(page: Page) {
    return page.getByTestId('snow-cleaner');
}

/**
 * The average depth (CSS px) of the snow drawn along the foot of the screen
 * in the strip `stripWidth` wide at the right edge, read from the snow canvas.
 */
function rightEdgeSnowDepth(page: Page, stripWidth: number) {
    return page.evaluate((stripWidth) => {
        const canvas = document.querySelector<HTMLCanvasElement>(
            '[data-testid="snowfall"]'
        );
        const context = canvas?.getContext('2d');
        if (!canvas || !context) {
            return 0;
        }
        const rows = 60;
        const pixels = context.getImageData(
            canvas.width - stripWidth,
            canvas.height - rows,
            stripWidth,
            rows
        ).data;
        let snowPixels = 0;
        for (let alpha = 3; alpha < pixels.length; alpha += 4) {
            if (pixels[alpha] > 128) {
                snowPixels++;
            }
        }
        return snowPixels / stripWidth;
    }, stripWidth);
}

test.describe('the snow cleaner, in winter', () => {
    test.use({ today: DECEMBER });

    test('comes to clear the foot of a page other than home, and new snow settles behind him', async ({
        page,
    }) => {
        // Minutes of snowfall are simulated frame by frame, at about three
        // simulated seconds per real one, and slower on a busy CI runner.
        test.setTimeout(SNOWFALL_TEST_TIMEOUT_MS);
        await openSettled(page, '/now');

        await test.step('he comes while the snow lying there is still thin', async () => {
            // Thin snow brings him once the foot of the page has been in
            // view a few seconds; on this page that is near 70 seconds of
            // snowfall, well before it could pile to the depth that calls
            // him at once.
            let snowfallMs = 0;
            while (
                (await snowCleaner(page).getAttribute('data-visible')) !==
                    'true' &&
                snowfallMs < 120_000
            ) {
                await toFootOfPage(page);
                await page.clock.runFor(5_000);
                snowfallMs += 5_000;
            }
            await expect(snowCleaner(page)).toHaveAttribute(
                'data-visible',
                'true'
            );
        });

        await test.step('snow falling on the ground he has cleared stays there', async () => {
            // He comes in from the right on his first round. Once he and his
            // heap are clear of the right edge, the snow there builds up
            // again while he is still walking.
            const stripWidth = 200;
            await page.clock.runFor(16_000);
            const before = await rightEdgeSnowDepth(page, stripWidth);
            await page.clock.runFor(40_000);
            await expect(snowCleaner(page)).toHaveAttribute(
                'data-visible',
                'true'
            );
            const after = await rightEdgeSnowDepth(page, stripWidth);

            expect(after - before).toBeGreaterThan(1);
        });
    });
});

/**
 * How much snow (CSS px squared, read from the snow canvas) lies on each
 * letter of the hero name: the opaque snow drawn over the letter's box and
 * the air just above it, where its cap stands.
 */
function snowOnEachLetter(page: Page) {
    return page.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>(
            '[data-testid="snowfall"]'
        );
        const context = canvas?.getContext('2d');
        if (!canvas || !context) {
            return [];
        }
        const pixelRatio = canvas.width / window.innerWidth;
        const capRoom = 24;
        const letters = document.querySelectorAll<HTMLElement>(
            '#hero [data-letter]'
        );
        return Array.from(letters, (letter) => {
            const box = letter.getBoundingClientRect();
            const left = Math.max(0, Math.floor(box.left * pixelRatio));
            const top = Math.max(
                0,
                Math.floor((box.top - capRoom) * pixelRatio)
            );
            const width = Math.ceil(box.width * pixelRatio);
            const height = Math.ceil((box.height + capRoom) * pixelRatio);
            const pixels = context.getImageData(left, top, width, height).data;
            let snowPixels = 0;
            for (let alpha = 3; alpha < pixels.length; alpha += 4) {
                if (pixels[alpha] > 200) {
                    snowPixels++;
                }
            }
            return {
                widthPx: box.width,
                snowArea: snowPixels / (pixelRatio * pixelRatio),
            };
        });
    });
}

test.describe('the snow on the name, in winter', () => {
    test.use({ today: DECEMBER });

    test('draws the snow at the size of its own canvas, where a scrollbar takes room', async ({
        page,
    }) => {
        // A scrollbar that takes room (as on Windows) leaves the canvas
        // narrower than the window. Headless Chromium hides scrollbars, so
        // the canvas is narrowed the same way here. Drawn at the window's
        // width, the snow would be squeezed left, off the letters.
        const scrollbarWidth = 17;
        await page.goto('/');
        await waitForHydration(page);
        await page.addStyleTag({
            content: `[data-testid="snowfall"] { width: calc(100% - ${scrollbarWidth}px) !important; }`,
        });
        await page.clock.runFor(SETTLE_MS);
        await expectSnowing(page);

        const readSizes = () =>
            page.evaluate(() => {
                const canvas = document.querySelector<HTMLCanvasElement>(
                    '[data-testid="snowfall"]'
                );
                return {
                    windowWidth: window.innerWidth,
                    canvasWidth: canvas?.clientWidth ?? 0,
                    drawingWidth: canvas?.width ?? 0,
                    pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
                };
            });

        await expect
            .poll(async () => {
                const sizes = await readSizes();
                return sizes.drawingWidth / sizes.pixelRatio;
            })
            .toBeCloseTo((await readSizes()).canvasWidth, 0);
        const sizes = await readSizes();
        expect(sizes.canvasWidth).toBe(sizes.windowWidth - scrollbarWidth);
    });

    test('gathers on the letters in caps', async ({ page }) => {
        // Minutes of snowfall are simulated frame by frame, at about three
        // simulated seconds per real one, and slower on a busy CI runner.
        test.setTimeout(SNOWFALL_TEST_TIMEOUT_MS);
        await openSettled(page);

        for (let snowfallMs = 0; snowfallMs < 240_000; snowfallMs += 5_000) {
            await page.clock.runFor(5_000);
        }

        const letters = await snowOnEachLetter(page);
        expect(letters.length).toBeGreaterThan(0);
        // Snow settles on most letters, rather than all sliding off them.
        const cappedLetters = letters.filter((letter) => letter.snowArea >= 10);
        expect(cappedLetters.length).toBeGreaterThanOrEqual(
            Math.ceil(letters.length / 2)
        );
        // And lies there in a layer, not as a few stray flakes.
        const nameWidth = letters.reduce(
            (total, letter) => total + letter.widthPx,
            0
        );
        const snowArea = letters.reduce(
            (total, letter) => total + letter.snowArea,
            0
        );
        expect(snowArea).toBeGreaterThan(nameWidth * 0.5);
    });
});
