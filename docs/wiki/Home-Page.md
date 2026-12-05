# Home page

> **In short:** `src/app/page.tsx` stacks six sections inside one `<main class="home-sections">`. Each section is a folder under `src/components/pages/home/` with its data in a `contents.ts`.

## Files involved

| Folder under `src/components/pages/home/` | Anchor      | Data file                               |
| ----------------------------------------- | ----------- | --------------------------------------- |
| `HeroArea/`                               | `#hero`     | `HeroArea/contents.ts` (social links)   |
| `AboutMeArea/`                            | `#about`    | `AboutMeArea/contents.ts` (facets)      |
| `SkillsArea/`                             | `#skills`   | `SkillsArea/contents.ts`                |
| `ProjectsArea/`                           | `#work`     | `ProjectsArea/contents.ts`              |
| `ArticlesArea/`                           | `#articles` | Latest posts from `src/lib/posts.ts`    |
| `ContactArea/`                            | `#contact`  | `ContactArea/contents.ts` (form fields) |

## Page order

```mermaid
flowchart TD
    P[src/app/page.tsx<br/>main.home-sections] --> S0[SectionUrlSync]
    P --> H[HeroArea]
    P --> A[AboutMeArea]
    P --> SK[SkillsArea]
    P --> PR[ProjectsArea]
    P --> AR[ArticlesArea]
    P --> C[ContactArea]
    H --> H1[GridBackground + ShinyTextAnimation + SocialIcons]
    A --> A1[SystemDiagram on lg, Bento below lg]
    SK --> SK1[SkillsPanel: AiShowcase + BuiltOnDivider + StackOverview]
    PR --> PR1[ProjectGroup: heading + ProjectGrid of ProjectCard, then ResumeBridge]
    AR --> AR1[3 x ArticleRow]
    C --> C1[ContactForm + SocialIcons]
```

## Each section

- **Hero.** Full screen. The name (`HeroName`) uses the Zain font and a shine animation over a pulsing grid. Then the job title and social icons. Name and title come from `constants.ts`. Both animations wait until 5 seconds after the page loads (`DeferredAnimations`), so they stay out of what Lighthouse and other speed tools measure.
- **About me.** Four "facet" cards around a portrait (`Core`). On large screens, `SystemDiagram` draws connector lines when you scroll to it (`useDrawOnScroll`). On smaller screens, `Bento` shows a 2x2 grid.
- **Skills.** AI comes first. `SkillsPanel` is a borderless backdrop with a soft violet glow at the top. The top half (`AiShowcase`) shows four featured AI skills as bordered `SkillCard`s (icon, name, one-line `summary`) and the rest of the AI toolkit as `SkillChip` pills. A `BuiltOnDivider` ("Built on") joins it to the bottom half (`StackOverview`): the full-stack skills as labelled `StackGroup` rows of chips. Cards and chips share the cards' hover: the border brightens and a brand-coloured arc follows the cursor (chips rest on a soft fill with no visible border). Each skill can set a brand `color`.
- **Projects** (heading "Open Source"). Two `ProjectGroup`s, each under a `ProjectGroupHeading` (title, a hairline, and the project count). "Packages & Plugins" shows the first 6 cards and "Hobby Projects" the first 3; the rest wait behind each group's "Show more" (`MoreProjects`). The counts are `collapsedPackageProjectCount` and `collapsedHobbyProjectCount` in `contents.ts`. Then a "View resume" link to `/resume` (`ResumeBridge`). "Show more", "View resume" and the articles' "View all articles" all use the shared outline `Button`/`ButtonLink` as rounded pills.
- **Project cards.** `ProjectGrid` is 1 column on phones, 2 on tablets and 3 on wide screens. Each `ProjectCard` is a compact tile: a mono header with its number and category (`ProjectCardMeta`; numbers restart at 01 in each group, and the category is tinted with the card's colour), the name, a description clamped to 3 lines (`ProjectDescription`), slanted tech tags (`ProjectTechLine`), and mono links under a hairline (`ProjectLinks`). Package cards put their "Code" link first; hobby cards put it last (`codeLinkPosition="last"` on the hobby `ProjectGroup`), after their website, demo or releases. Each card gets its own colour from its page-wide index (golden angle), so colours stay distinct across groups, shown as a small ribbon on its left edge.
- **Read more.** When a description does not fit in 3 lines, a "Read more" button in the card's colour appears under it (`useLineClampOverflow` measures this in the browser, so it is not in the static HTML; the full text always is). It glides open and shut (`useAnimatedDescriptionClamp`; instant with reduced motion). With a mouse, an open card folds back 2 seconds after the pointer leaves it, and coming back cancels that (`useCollapseAfterPointerLeave`); touch screens never auto-fold. Only the opened card grows: `ProjectGridList` runs `useOpenCardRowHeights`, which keeps the other cards in that row at the row's clamped height instead of letting the grid stretch them.
- **Project card hover.** The ribbon runs down the card, the corner glow fades in, and the tech tags fill with the card's colour one after another, left to right. Hovering one tag blooms a glow around and inside it; tags never move. The mono text here and in the article rows uses the system mono font (`pages/common/monoText.ts`), so the home page loads no extra font.
- **Articles.** The 3 newest posts as a compact list of `ArticleRow`s, then a centred "View all articles" link. The section is hidden when there are no posts. Each row is one link to the article: a calendar `DateTile` painted in the cover colours (it replaces the cover image, which only repeated the title), a mono line with the category (or first tag), reading time and series part, the title, a 2-line description, up to 3 `#tag` links to the filtered list (`ArticleRowTags`, above the row link so they stay clickable), and an arrow on wider screens. On hover the cover-colour glow blooms from behind the date tile and the arrow takes the cover colour; nothing moves. `ArticleRow` lives in `src/components/pages/articles/` because it is also the list layout of the `/articles` page (see [Article listing and search](Article-Listing-and-Search.md)).
- **Contact.** A form with captcha. See [Contact form](Contact-Form.md).

## Section backgrounds

Each `<section>` inside `main.home-sections` is at least one screen tall and has a soft vertical colour swell. The colours cycle indigo, blue, yellow, teal (`nth-of-type` in `globals.css`). The hero is a `<div>`, so the cycle starts at About. See [Page backgrounds](Page-Backgrounds.md).

## How to change it

- **Edit text or lists:** change the section's `contents.ts`. Keep `index.tsx` thin.
- **Change name, title, links:** edit `src/config/constants.ts`.
- **Add a project:** add it to `packageProjects` or `hobbyProjects` in `ProjectsArea/contents.ts`. Keep each collapsed count a multiple of 3 so the last visible row is full (a content test checks this).
- **Add a skill:** drop its logo into `public/icons/skills/<name>.svg` (a 24x24 `viewBox`; only the shape is used), then put the skill in `SkillsArea/contents.ts` with `icon: '<name>'`: `featuredAiSkills` (needs a `summary`), `aiToolkit`, or the right row of `stackGroups`.
- **Add a section:** create a folder with `index.tsx`, add it to `page.tsx`, add its id to `homeSectionIds` in `Navbar/contents.ts`, and give its surfaces the accent bloom (see [Design system](Design-System.md)).

## Good to know

- **Skill logos load lazily.** They are not inline SVG: each `SkillIcon` is a CSS mask pointing at its file in `public/icons/skills/`, painted with `currentColor`. `SkillIconsRegion` turns the masks on only when the section is about 600px from the screen (`useHasNearedViewport`), so the logos stay out of the page's HTML and start-up. Skill names, headings and summaries are plain text in the static HTML, so search engines see everything.

- **Read more state lives in the DOM for the grid.** `useOpenCardRowHeights` finds open cards by their toggle's `aria-expanded="true"` (watched with a `MutationObserver`) and briefly re-adds `line-clamp-3` to measure the clamped height. Keep the toggle's `aria-expanded`/`aria-controls` and the shared class in `ProjectDescription/descriptionClamp.ts` if you change the markup.
- **The project description clamp must not stretch.** Cards in one grid row share the tallest card's height. A wrapper `div` around the description takes that extra height, never the clamped `<p>` itself: a `line-clamp` box taller than its 3 lines lets some browsers paint lines 4 and 5 under the ellipsis, on top of the tech tags.
- Section headings use the shared `SectionHeading` from `src/components/pages/common/`.
- `AnimatedUnderline` and `DotBackground` exist but are not used on any page right now.

## Related pages

- [Contact form](Contact-Form.md)
- [Navigation and scroll](Navigation-and-Scroll.md)
- [Design system](Design-System.md)
