import type { Locator } from '@playwright/test';
import { homeSectionIds } from '@/components/layout/Navbar/contents';
import { socialLinks } from '@/components/pages/home/HeroArea/contents';
import {
    collapsedPackageProjectCount,
    collapsedHobbyProjectCount,
    packageProjects,
    hobbyProjects,
} from '@/components/pages/home/ProjectsArea/contents';
import {
    aiShowcaseTitle,
    aiToolkit,
    aiToolkitTitle,
    featuredAiSkills,
    stackGroups,
    stackOverviewTitle,
} from '@/components/pages/home/SkillsArea/contents';
import { personGivenName, professionalTitle } from '@/config/constants';
import {
    expect,
    publishedArticles,
    test,
    waitForHydration,
} from '@tests/e2e/fixtures';

// The ids match the `revealRegionId` each ProjectGroup gets in ProjectsArea.
const projectGroups = [
    {
        name: 'package',
        projects: packageProjects,
        collapsedCount: collapsedPackageProjectCount,
        revealRegionId: 'more-package-projects',
    },
    {
        name: 'hobby',
        projects: hobbyProjects,
        collapsedCount: collapsedHobbyProjectCount,
        revealRegionId: 'more-hobby-projects',
    },
];

/**
 * The first project description toggle still offering "Read more", pinned by
 * the description it controls. Its accessible name turns into "Read less"
 * once it opens, so a locator matching the name would jump to the next card.
 */
async function pinFirstReadMoreToggle(scope: Locator) {
    const firstClosedToggle = scope
        .getByRole('button', { name: /^Read more of the / })
        .first();
    await firstClosedToggle.scrollIntoViewIfNeeded();
    const descriptionId = await firstClosedToggle.getAttribute('aria-controls');
    const page = scope.page();
    return {
        descriptionId,
        toggle: page.locator(`button[aria-controls="${descriptionId}"]`),
        description: page.locator(`[id="${descriptionId}"]`),
    };
}

test.describe('home page', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
    });

    test('shows the hero with the name and professional title', async ({
        page,
    }) => {
        const hero = page.locator('#hero');

        await expect(hero.getByRole('heading', { level: 1 })).toContainText(
            personGivenName
        );
        await expect(hero.getByText(professionalTitle)).toBeVisible();
    });

    test('renders every home section in the page', async ({ page }) => {
        for (const sectionId of homeSectionIds) {
            const section = page.locator(`#${sectionId}`);
            await section.scrollIntoViewIfNeeded();
            await expect(section, `#${sectionId}`).toBeVisible();
        }
    });

    test('links every social profile in a new tab', async ({ page }) => {
        const links = page.locator('#hero a[target="_blank"]');

        await expect(links).toHaveCount(socialLinks.length);
        for (const link of await links.all()) {
            await expect(link).toHaveAttribute('rel', /noopener/);
            await expect(link).toHaveAccessibleName(/.+/);
        }
    });

    test('leads the skills section with the AI engineering panel', async ({
        page,
    }) => {
        const skills = page.locator('#skills');
        const panelHeading = skills.getByRole('heading', {
            level: 3,
            name: aiShowcaseTitle,
        });
        const stackHeading = skills.getByRole('heading', {
            level: 3,
            name: stackOverviewTitle,
        });

        await panelHeading.scrollIntoViewIfNeeded();
        await expect(panelHeading).toBeVisible();
        for (const skill of featuredAiSkills) {
            await expect(
                skills.getByRole('heading', {
                    level: 4,
                    name: skill.name,
                    exact: true,
                })
            ).toBeVisible();
        }
        await expect(
            skills
                .getByRole('list', { name: aiToolkitTitle })
                .getByRole('listitem')
        ).toHaveCount(aiToolkit.length);

        const panelTop = (await panelHeading.boundingBox())?.y ?? 0;
        const stackTop = (await stackHeading.boundingBox())?.y ?? 0;
        expect(stackTop).toBeGreaterThan(panelTop);
    });

    test('borders the featured AI cards, not the panel around them', async ({
        page,
    }) => {
        const panel = page.locator('#skills [data-skills-panel]');
        const featuredCards = panel.locator('li[data-spotlight-surface]', {
            has: page.getByRole('heading', { level: 4 }),
        });

        await panel.scrollIntoViewIfNeeded();
        await expect(panel).toHaveCSS('border-top-width', '0px');
        await expect(featuredCards).toHaveCount(featuredAiSkills.length);
        for (const card of await featuredCards.all()) {
            await expect(card).toHaveCSS('border-top-width', '1px');
        }
        await expect(
            panel.getByRole('heading', { level: 3, name: stackOverviewTitle })
        ).toBeAttached();
    });

    test('lists every full-stack row with its skills', async ({ page }) => {
        const skills = page.locator('#skills');

        for (const group of stackGroups) {
            const row = skills.getByRole('list', {
                name: group.title,
                exact: true,
            });
            await row.scrollIntoViewIfNeeded();
            await expect(row, group.title).toBeVisible();
            await expect(row.getByRole('listitem')).toHaveCount(
                group.skills.length
            );
        }
    });

    test('loads the skill logos only once the section nears the screen', async ({
        page,
    }) => {
        const logoRequests: string[] = [];
        page.on('request', (request) => {
            if (request.url().includes('/icons/skills/')) {
                logoRequests.push(request.url());
            }
        });
        await page.goto('/');
        await waitForHydration(page);

        const region = page.locator('#skills [data-skill-icons]');
        await expect(region).toHaveAttribute('data-skill-icons', 'pending');
        expect(logoRequests).toEqual([]);

        await page.locator('#skills').scrollIntoViewIfNeeded();
        await expect(region).toHaveAttribute('data-skill-icons', 'ready');
        await expect(
            page.locator('#skills [data-skill-icon="claude"]')
        ).toHaveCSS('mask-image', /icons\/skills\/claude\.svg/);
        await expect.poll(() => logoRequests.length).toBeGreaterThan(0);
    });

    test('blooms a skill chip logo to its brand colour on hover', async ({
        page,
    }, testInfo) => {
        test.skip(
            testInfo.project.name === 'mobile' ||
                testInfo.project.name === 'tablet',
            'touch devices have no hover'
        );
        const chip = page
            .locator('#skills')
            .getByRole('listitem')
            .filter({ hasText: /^Claude$/ });
        const logo = chip.locator('[data-skill-icon]');

        await chip.scrollIntoViewIfNeeded();
        await expect(logo).not.toHaveCSS('color', 'rgb(217, 119, 87)');
        await chip.hover();
        await expect(logo).toHaveCSS('color', 'rgb(217, 119, 87)');
    });

    test('lights a skill chip border near the cursor on hover', async ({
        page,
    }, testInfo) => {
        test.skip(
            testInfo.project.name === 'mobile' ||
                testInfo.project.name === 'tablet',
            'touch devices have no hover'
        );
        const chip = page
            .locator('#skills')
            .getByRole('listitem')
            .filter({ hasText: /^Vector Search$/ });
        const litEdge = chip.locator('span[aria-hidden]').last();

        await chip.scrollIntoViewIfNeeded();
        await expect(chip).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
        await expect(litEdge).toHaveCSS('opacity', '0');
        await chip.hover();
        await expect(chip).not.toHaveCSS(
            'border-top-color',
            'rgba(0, 0, 0, 0)'
        );
        await expect(litEdge).toHaveCSS('opacity', '1');
        await expect(chip).toHaveCSS('cursor', 'pointer');
    });

    for (const group of projectGroups) {
        test(`reveals the remaining ${group.name} projects with "Show more"`, async ({
            page,
        }) => {
            test.skip(
                group.projects.length <= group.collapsedCount,
                `every ${group.name} project already fits in the collapsed grid`
            );
            const toggle = page.locator(
                `#work button[aria-controls="${group.revealRegionId}"]`
            );
            const revealRegion = page.locator(`#${group.revealRegionId}`);

            await toggle.scrollIntoViewIfNeeded();
            await expect(toggle).toHaveText('Show more');
            await expect(toggle).toHaveAttribute('aria-expanded', 'false');
            await expect(revealRegion).toBeHidden();
            await toggle.click();

            await expect(toggle).toHaveText('Show less');
            await expect(toggle).toHaveAttribute('aria-expanded', 'true');
            await expect(revealRegion).toBeVisible();
        });
    }

    for (const group of projectGroups) {
        test(`numbers the ${group.name} project cards from 01`, async ({
            page,
        }) => {
            const toggle = page.locator(
                `#work button[aria-controls="${group.revealRegionId}"]`
            );
            const cardNumber = (projectName: string) =>
                page
                    .locator('#work li[data-spotlight-surface]')
                    .filter({
                        has: page.getByRole('heading', {
                            level: 4,
                            name: projectName,
                            exact: true,
                        }),
                    })
                    .locator('p')
                    .first()
                    .locator('span')
                    .first();

            // Open the group so the cards behind "Show more" are counted too.
            if ((await toggle.count()) > 0) {
                await waitForHydration(page);
                await toggle.scrollIntoViewIfNeeded();
                await toggle.click();
            }

            for (const [index, project] of group.projects.entries()) {
                await expect(cardNumber(project.name), project.name).toHaveText(
                    String(index + 1).padStart(2, '0')
                );
            }
        });
    }

    test('lays the project cards out in as many columns as the screen fits', async ({
        page,
    }, testInfo) => {
        // Only the desktop and mobile projects run this spec (playwright.config).
        const columnsByScreen: Record<string, number> = {
            desktop: 3,
            mobile: 1,
        };
        const expectedColumns = columnsByScreen[testInfo.project.name];
        test.skip(
            expectedColumns === undefined,
            'no column expectation for this screen'
        );
        const cards = page.locator('#work li[data-spotlight-surface]');

        await cards.first().scrollIntoViewIfNeeded();
        const firstRowTop = (await cards.first().boundingBox())?.y;
        const tops = await Promise.all(
            Array.from(
                { length: expectedColumns + 1 },
                async (_, index) => (await cards.nth(index).boundingBox())?.y
            )
        );

        expect(tops.slice(0, expectedColumns)).toEqual(
            Array(expectedColumns).fill(firstRowTop)
        );
        expect(tops[expectedColumns]).toBeGreaterThan(firstRowTop ?? 0);
    });

    test('keeps every project description to three lines when its card is stretched', async ({
        page,
    }) => {
        const cards = page.locator('#work li[data-spotlight-surface]');
        const firstCard = cards.first();

        await firstCard.scrollIntoViewIfNeeded();
        // Make the first card much taller than its content, so the grid
        // stretches the rest of its row the way a card with wrapped links does.
        await firstCard.evaluate((card: HTMLElement) => {
            card.style.minHeight = `${card.offsetHeight + 160}px`;
        });

        const descriptions = await cards.evaluateAll((items) =>
            items
                .map((card) =>
                    card.querySelector<HTMLParagraphElement>('p.line-clamp-3')
                )
                .filter(
                    (paragraph): paragraph is HTMLParagraphElement =>
                        paragraph !== null && paragraph.offsetParent !== null
                )
                .map((paragraph) => ({
                    text: paragraph.textContent?.slice(0, 30) ?? '',
                    height: paragraph.getBoundingClientRect().height,
                    lineHeight: parseFloat(
                        getComputedStyle(paragraph).lineHeight
                    ),
                }))
        );

        expect(descriptions.length).toBeGreaterThan(0);
        for (const description of descriptions) {
            expect(description.height, description.text).toBeLessThanOrEqual(
                description.lineHeight * 3 + 1
            );
        }
    });

    test('reveals a whole project description with "Read more" and folds it back', async ({
        page,
    }) => {
        await waitForHydration(page);
        const { toggle, description } = await pinFirstReadMoreToggle(
            page.locator('#work')
        );
        const lineCount = () =>
            description.evaluate(
                (paragraph) =>
                    paragraph.getBoundingClientRect().height /
                    parseFloat(getComputedStyle(paragraph).lineHeight)
            );

        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        expect(await lineCount()).toBeLessThanOrEqual(3.05);
        await toggle.click();

        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(toggle).toHaveText(/^Read less/);
        await expect.poll(lineCount).toBeGreaterThan(3.05);

        await toggle.click();

        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(toggle).toHaveText(/^Read more/);
        await expect.poll(lineCount).toBeLessThanOrEqual(3.05);
    });

    test('grows only the opened project card, not the rest of its row', async ({
        page,
    }, testInfo) => {
        test.skip(
            testInfo.project.name !== 'desktop',
            'needs the three-column grid'
        );
        await waitForHydration(page);
        const packageGrid = page.locator('#work ul.grid').first();
        const firstRow = packageGrid.locator('> li').filter({ visible: true });
        const rowHeights = () =>
            firstRow.evaluateAll((cards) =>
                cards
                    .slice(0, 3)
                    .map((card) => (card as HTMLElement).offsetHeight)
            );
        const { toggle, descriptionId } =
            await pinFirstReadMoreToggle(packageGrid);
        const openedIndex = await firstRow.evaluateAll(
            (cards, controlledId) =>
                cards.findIndex((card) =>
                    card.querySelector(
                        `button[aria-controls="${controlledId}"]`
                    )
                ),
            descriptionId
        );
        expect(
            openedIndex,
            'a first-row card offers Read more'
        ).toBeGreaterThanOrEqual(0);
        expect(openedIndex).toBeLessThan(3);
        const before = await rowHeights();

        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');

        await expect
            .poll(async () => (await rowHeights())[openedIndex])
            .toBeGreaterThan(before[openedIndex]);
        const after = await rowHeights();
        after.forEach((height, index) => {
            if (index !== openedIndex) {
                expect(height, `card ${index + 1}`).toBe(before[index]);
            }
        });
    });

    test('folds an opened description two seconds after the mouse leaves its card', async ({
        page,
    }, testInfo) => {
        test.skip(
            testInfo.project.name === 'mobile',
            'touch devices have no hover, so nothing folds on its own there'
        );
        await waitForHydration(page);
        const { toggle } = await pinFirstReadMoreToggle(page.locator('#work'));
        const card = page
            .locator('#work li[data-spotlight-surface]')
            .filter({ has: toggle });
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');

        // Leaving and coming back within two seconds keeps it open.
        await page.mouse.move(1, 1);
        await page.waitForTimeout(1_000);
        await card.hover();
        await page.waitForTimeout(1_500);
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');

        // Leaving for good folds it after the delay and the closing glide.
        await page.mouse.move(1, 1);
        await page.waitForTimeout(1_000);
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false', {
            timeout: 4_000,
        });
    });

    test('tints a project card tech tags and grows its ribbon on card hover', async ({
        page,
    }, testInfo) => {
        test.skip(
            testInfo.project.name === 'mobile',
            'touch devices have no hover'
        );
        const card = page.locator('#work li[data-spotlight-surface]').first();
        const tagFace = card
            .getByRole('list', { name: 'Tech stack' })
            .getByRole('listitem')
            .first()
            .locator('span');
        // The ribbon is the card's first child; SpotlightBorder is its last.
        const ribbon = card.locator('xpath=./span[@aria-hidden]').first();

        await card.scrollIntoViewIfNeeded();
        const restingFill = await tagFace.evaluate(
            (face) => getComputedStyle(face).backgroundColor
        );
        const restingRibbonHeight = (await ribbon.boundingBox())?.height ?? 0;
        await card.getByRole('heading', { level: 4 }).hover();

        await expect
            .poll(() =>
                tagFace.evaluate(
                    (face) => getComputedStyle(face).backgroundColor
                )
            )
            .not.toBe(restingFill);
        await expect
            .poll(async () => (await ribbon.boundingBox())?.height ?? 0)
            .toBeGreaterThan(restingRibbonHeight * 4);
    });

    test('blooms a glow around a hovered tech tag without moving it', async ({
        page,
    }, testInfo) => {
        test.skip(
            testInfo.project.name === 'mobile',
            'touch devices have no hover'
        );
        const tag = page
            .locator('#work li[data-spotlight-surface]')
            .first()
            .getByRole('list', { name: 'Tech stack' })
            .getByRole('listitem')
            .first();
        // The halo is a drop-shadow whose colour is fully transparent at rest.
        // Chromium reports the colour-mix result as `oklab(L a b / alpha)`.
        const haloAlpha = () =>
            tag.evaluate((element) => {
                const match = getComputedStyle(element).filter.match(
                    /drop-shadow\(\w+\([^/)]*\/\s*([\d.]+)\)/
                );
                return match ? Number(match[1]) : 1;
            });

        await tag.scrollIntoViewIfNeeded();
        const restingBox = await tag.boundingBox();
        expect(await haloAlpha()).toBe(0);
        await tag.hover();

        await expect.poll(haloAlpha).toBeGreaterThan(0);
        expect(await tag.boundingBox()).toEqual(restingBox);
    });

    test('teases the newest articles', async ({ page }) => {
        const articles = publishedArticles();
        test.skip(articles.length === 0, 'no published articles');
        const teaser = page.locator('#articles');
        const expectedCount = Math.min(3, articles.length);

        await teaser.scrollIntoViewIfNeeded();
        for (const article of articles.slice(0, expectedCount)) {
            await expect(
                teaser.locator(`a[href="${article.path}"]`).first()
            ).toBeAttached();
        }
        await expect(
            teaser.getByRole('link', { name: 'View all articles' })
        ).toHaveAttribute('href', '/articles');
    });

    test('opens an article from anywhere on its row, and a tag opens the filtered list', async ({
        page,
    }) => {
        test.skip(publishedArticles().length === 0, 'no published articles');
        const row = page
            .locator('#articles li[data-spotlight-surface]')
            .first();
        const articleHref = await row
            .getByRole('heading', { level: 3 })
            .locator('xpath=ancestor::a')
            .getAttribute('href');
        const tagLink = row
            .getByRole('list', { name: 'Tags' })
            .getByRole('link')
            .first();
        const tagHref = await tagLink.getAttribute('href');

        // The date tile sits outside the link, under its stretched overlay.
        await row.scrollIntoViewIfNeeded();
        const tileBox = await row.locator('time').boundingBox();
        await page.mouse.click(
            (tileBox?.x ?? 0) + (tileBox?.width ?? 0) / 2,
            (tileBox?.y ?? 0) + (tileBox?.height ?? 0) / 2
        );
        await expect(page).toHaveURL(new RegExp(`${articleHref}$`));

        await page.goBack();
        await tagLink.click();
        await expect(page).toHaveURL(
            (url) => `${url.pathname}${url.search}` === tagHref
        );
    });

    test('blooms an article row glow on hover without moving it', async ({
        page,
    }, testInfo) => {
        test.skip(
            testInfo.project.name === 'mobile',
            'touch devices have no hover'
        );
        test.skip(publishedArticles().length === 0, 'no published articles');
        const row = page
            .locator('#articles li[data-spotlight-surface]')
            .first();
        const arrow = row.locator('xpath=./*[local-name()="svg"]');
        const glowOpacity = () =>
            row.evaluate(
                (element) => getComputedStyle(element, '::before').opacity
            );

        await row.scrollIntoViewIfNeeded();
        await page.mouse.move(0, 0);
        const restingBox = await row.boundingBox();
        expect(Number(await glowOpacity())).toBeLessThan(1);
        await expect(arrow).toBeVisible();
        const restingArrowColour = await arrow.evaluate(
            (element) => getComputedStyle(element).color
        );
        await row.hover();

        await expect.poll(glowOpacity).toBe('1');
        await expect
            .poll(() =>
                arrow.evaluate((element) => getComputedStyle(element).color)
            )
            .not.toBe(restingArrowColour);
        expect(await row.boundingBox()).toEqual(restingBox);
    });

    test('hides the article row arrow on phones', async ({
        page,
    }, testInfo) => {
        test.skip(testInfo.project.name !== 'mobile', 'phone layout only');
        test.skip(publishedArticles().length === 0, 'no published articles');
        const row = page
            .locator('#articles li[data-spotlight-surface]')
            .first();

        await row.scrollIntoViewIfNeeded();
        await expect(row.locator('xpath=./*[local-name()="svg"]')).toBeHidden();
    });
});

test.describe('hero animations', () => {
    test('stay still until 5 seconds after the page loads', async ({
        page,
    }) => {
        // The fake clock flows in real time until runFor skips it ahead, so
        // hydration still settles normally before the delay is fast-forwarded.
        await page.clock.install();
        await page.goto('/');
        await waitForHydration(page);

        const hero = page.locator('#hero');
        const nameShine = hero.getByRole('heading', { level: 1 }).locator('..');
        const gridPulse = hero.locator('> div').last();

        await expect(nameShine).toHaveCSS('animation-name', 'none');
        await expect(gridPulse).toHaveCSS('animation-name', 'none');

        await page.clock.runFor(5_000);

        await expect(nameShine).toHaveCSS('animation-name', /shine/);
        await expect(gridPulse).toHaveCSS('animation-name', 'pulse');
    });
});
