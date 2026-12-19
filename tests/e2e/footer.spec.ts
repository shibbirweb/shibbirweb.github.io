import type { Page } from '@playwright/test';
import {
    githubActivityCacheKey,
    githubActivityDays,
    githubActivityURL,
} from '@/components/layout/Footer/SignatureDither/contents';
import { toLocalIsoDate } from '@/components/layout/Footer/SignatureDither/githubActivity';
import {
    defaultToday,
    expect,
    test,
    waitForHydration,
} from '@tests/e2e/fixtures';

/**
 * A year of contributions ending on the day the browser's clock is pinned to
 * (see `defaultToday`), the shape the proxy returns. The
 * recent days get `recentLevel(index)` (index 0 is the oldest shown day), the
 * rest of the year is empty.
 */
function yearOfContributions(recentLevel: (index: number) => number = () => 4) {
    const today = defaultToday;
    const firstRecent = 365 - githubActivityDays;
    return {
        total: { lastYear: 365 },
        contributions: Array.from({ length: 365 }, (_, index) => {
            const date = new Date(today);
            date.setDate(today.getDate() - (364 - index));
            const level =
                index >= firstRecent ? recentLevel(index - firstRecent) : 0;
            return {
                date: toLocalIsoDate(date),
                count: level * 3,
                level,
            };
        }),
    };
}

/** Serves the mocked calendar for every proxy request, counting them. */
async function mockProxy(page: Page, recentLevel?: (index: number) => number) {
    const requests = { count: 0 };
    await page.route(githubActivityURL, (route) => {
        requests.count++;
        return route.fulfill({ json: yearOfContributions(recentLevel) });
    });
    return requests;
}

async function openFooter(page: Page) {
    await page.goto('/');
    await waitForHydration(page);
    await page.locator('footer').scrollIntoViewIfNeeded();
}

type CanvasRegion = {
    left: number;
    top: number;
    right: number;
    bottom: number;
};

/**
 * A fingerprint of what the dither canvas shows right now, how many pixels are
 * painted, and their summed brightness, read inside the page from its 2D
 * context. `region` (shares of the canvas, 0..1) limits the read.
 */
async function readCanvas(page: Page, region?: CanvasRegion) {
    return page.locator('footer canvas').evaluate((element, area) => {
        const canvas = element as HTMLCanvasElement;
        const context = canvas.getContext('2d');
        if (!context || canvas.width === 0 || canvas.height === 0) {
            return { fingerprint: 0, paintedPixels: 0, brightness: 0 };
        }
        const bounds = area ?? { left: 0, top: 0, right: 1, bottom: 1 };
        const left = Math.floor(bounds.left * canvas.width);
        const top = Math.floor(bounds.top * canvas.height);
        const width = Math.max(
            1,
            Math.floor((bounds.right - bounds.left) * canvas.width)
        );
        const height = Math.max(
            1,
            Math.floor((bounds.bottom - bounds.top) * canvas.height)
        );
        const { data } = context.getImageData(left, top, width, height);
        let fingerprint = 0;
        let paintedPixels = 0;
        let brightness = 0;
        for (let i = 0; i < data.length; i += 4) {
            fingerprint = (fingerprint * 31 + data[i] + data[i + 3]) >>> 0;
            if (data[i + 3] > 0) {
                paintedPixels++;
                brightness += data[i];
            }
        }
        return { fingerprint, paintedPixels, brightness };
    }, region);
}

/**
 * Waits until the canvas stops changing. The fade from the decorative
 * calendar onto the real one runs a few seconds after the footer appears, and
 * a slow runner stretches that, so this allows well beyond the default
 * five-second poll.
 */
async function waitForStillCanvas(page: Page) {
    let previous = -1;
    await expect
        .poll(
            async () => {
                const { fingerprint } = await readCanvas(page);
                const isStill = fingerprint === previous;
                previous = fingerprint;
                return isStill;
            },
            { intervals: [400], timeout: 15_000 }
        )
        .toBe(true);
}

// The pointer's spot, as shares of the canvas: over the second "B", where
// the letters are dense (the middle of the name is the gap between words).
const POINTER_SPOT = { across: 0.34, down: 0.5 };
const AROUND_POINTER: CanvasRegion = {
    left: 0.3,
    top: 0.3,
    right: 0.38,
    bottom: 0.7,
};

async function hoverSignature(page: Page) {
    const box = await page.locator('footer canvas').boundingBox();
    if (!box) {
        throw new Error('footer signature has no box');
    }
    await page.mouse.move(
        box.x + box.width * POINTER_SPOT.across,
        box.y + box.height * POINTER_SPOT.down,
        { steps: 6 }
    );
}

/**
 * Presses on the signature without moving the mouse there, so only the ripple
 * (and not the pointer lamp) changes the canvas. The canvas ignores pointer
 * events, so the press lands on the surface around it, as a real one does.
 */
async function pressSignature(page: Page) {
    const box = await page.locator('footer canvas').boundingBox();
    if (!box) {
        throw new Error('footer signature has no box');
    }
    await page
        .locator('footer svg')
        .first()
        .dispatchEvent('pointerdown', {
            clientX: box.x + box.width * POINTER_SPOT.across,
            clientY: box.y + box.height * POINTER_SPOT.down,
        });
}

async function readCachedLevels(page: Page): Promise<string | null> {
    return page.evaluate((cacheKey) => {
        const raw = window.localStorage.getItem(cacheKey);
        return raw ? (JSON.parse(raw) as { levels: string }).levels : null;
    }, githubActivityCacheKey);
}

test.describe('footer GitHub activity', () => {
    test('loads the calendar once the footer nears, then serves it from the cache', async ({
        page,
    }) => {
        const proxy = await mockProxy(page);

        await page.goto('/');
        await waitForHydration(page);
        expect(proxy.count, 'no request before the footer nears').toBe(0);

        await page.locator('footer').scrollIntoViewIfNeeded();
        await expect.poll(() => proxy.count).toBe(1);
        await expect
            .poll(() => readCachedLevels(page))
            .toBe('4'.repeat(githubActivityDays));

        await page.reload();
        await waitForHydration(page);
        await page.locator('footer').scrollIntoViewIfNeeded();
        await expect(page.locator('footer canvas')).toBeVisible();
        expect(proxy.count, 'a fresh cache skips the proxy').toBe(1);
    });

    test('keeps the decorative calendar when the proxy fails', async ({
        page,
    }) => {
        let proxyRequests = 0;
        await page.route(githubActivityURL, (route) => {
            proxyRequests++;
            return route.fulfill({ status: 503, body: 'unavailable' });
        });

        await openFooter(page);

        await expect.poll(() => proxyRequests).toBe(1);
        await expect
            .poll(async () => (await readCanvas(page)).paintedPixels)
            .toBeGreaterThan(0);
        expect(await readCachedLevels(page)).toBeNull();
    });

    test('dithers the busy days denser than the quiet ones', async ({
        page,
    }) => {
        // The older half of the days empty, the newer half the busiest.
        await mockProxy(page, (index) =>
            index < githubActivityDays / 2 ? 0 : 4
        );
        await openFooter(page);
        await waitForStillCanvas(page);

        const quiet = await readCanvas(page, {
            left: 0,
            top: 0,
            right: 0.4,
            bottom: 1,
        });
        const busy = await readCanvas(page, {
            left: 0.6,
            top: 0,
            right: 1,
            bottom: 1,
        });
        expect(busy.paintedPixels).toBeGreaterThan(quiet.paintedPixels * 2);
    });
});

test.describe('footer dither with a mouse', () => {
    test.skip(({ isMobile }) => isMobile, 'hover needs a fine pointer');
    test.use({ colorScheme: 'dark' });

    test('paints the decorative calendar when the proxy is out of reach', async ({
        page,
    }) => {
        // No mock: the fixture blocks every third-party request.
        await openFooter(page);

        await expect
            .poll(async () => (await readCanvas(page)).paintedPixels)
            .toBeGreaterThan(0);
    });

    test('brightens the pixels under the pointer and settles when it leaves', async ({
        page,
    }) => {
        await mockProxy(page, () => 1);
        await openFooter(page);
        await page.mouse.move(1, 1);
        await waitForStillCanvas(page);
        const atRest = await readCanvas(page, AROUND_POINTER);

        await hoverSignature(page);
        await expect
            .poll(
                async () => (await readCanvas(page, AROUND_POINTER)).brightness
            )
            .toBeGreaterThan(atRest.brightness * 1.5);

        await page.mouse.move(1, 1);
        await waitForStillCanvas(page);
        expect(
            (await readCanvas(page, AROUND_POINTER)).brightness
        ).toBeLessThan(atRest.brightness * 1.3);
    });

    test('drifts while lit and holds still at rest', async ({ page }) => {
        await mockProxy(page);
        await openFooter(page);
        await page.mouse.move(1, 1);
        await waitForStillCanvas(page);

        const atRest = (await readCanvas(page)).fingerprint;
        await page.waitForTimeout(700);
        expect((await readCanvas(page)).fingerprint).toBe(atRest);

        await hoverSignature(page);
        await page.waitForTimeout(800);
        const lit = (await readCanvas(page)).fingerprint;
        await page.waitForTimeout(700);
        expect((await readCanvas(page)).fingerprint).not.toBe(lit);
    });

    test('sends a ripple through the pixels on click', async ({ page }) => {
        await mockProxy(page);
        await openFooter(page);
        // Park the pointer far away so only the ripple moves the canvas.
        await page.mouse.move(1, 1);
        await waitForStillCanvas(page);
        const before = (await readCanvas(page)).fingerprint;

        await pressSignature(page);

        await expect
            .poll(async () => (await readCanvas(page)).fingerprint)
            .not.toBe(before);
        await waitForStillCanvas(page);
        expect((await readCanvas(page)).fingerprint).toBe(before);
    });

    test('lights up but holds still under reduced motion', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await mockProxy(page, () => 1);
        await openFooter(page);
        await page.mouse.move(1, 1);
        await waitForStillCanvas(page);
        const atRest = await readCanvas(page, AROUND_POINTER);

        await hoverSignature(page);
        await expect
            .poll(
                async () => (await readCanvas(page, AROUND_POINTER)).brightness
            )
            .toBeGreaterThan(atRest.brightness * 1.5);
        await waitForStillCanvas(page);
        const lit = (await readCanvas(page)).fingerprint;
        await page.waitForTimeout(700);
        expect((await readCanvas(page)).fingerprint).toBe(lit);
    });

    test('redraws in the new colours when the theme switches', async ({
        page,
    }) => {
        await mockProxy(page);
        await openFooter(page);
        await waitForStillCanvas(page);
        const before = (await readCanvas(page)).fingerprint;

        await page.evaluate(() => {
            const root = document.documentElement;
            const isDark =
                root.dataset.theme === 'dark' ||
                (!root.dataset.theme &&
                    window.matchMedia('(prefers-color-scheme: dark)').matches);
            root.dataset.theme = isDark ? 'light' : 'dark';
        });

        await expect
            .poll(async () => (await readCanvas(page)).fingerprint)
            .not.toBe(before);
    });
});

test.describe('footer dither on a touch screen', () => {
    test.skip(({ isMobile }) => !isMobile, 'runs on the mobile project');

    test('shows the still calendar and ripples on a tap', async ({ page }) => {
        await mockProxy(page);
        await openFooter(page);
        await waitForStillCanvas(page);
        const before = (await readCanvas(page)).fingerprint;

        await page.locator('footer svg').first().tap();

        await expect
            .poll(async () => (await readCanvas(page)).fingerprint)
            .not.toBe(before);
        await waitForStillCanvas(page);
        expect((await readCanvas(page)).fingerprint).toBe(before);
    });
});
