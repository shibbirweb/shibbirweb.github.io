// Generates docs/wiki/Home.md, the GitHub wiki's front page, from the
// portfolio's own data (see src/lib/wiki). The publish-wiki workflow runs this
// on every push to master, so the wiki follows the site without hand edits;
// the generated page is not committed. Run `pnpm gen:wiki` to preview it.

import fs from 'node:fs';
import path from 'node:path';

const WIKI_HOME = path.join(process.cwd(), 'docs/wiki/Home.md');

async function main(): Promise<void> {
    // careerExperience (in the about-me copy) is counted from the build time,
    // which only a Next build sets; stamp it now before the data loads.
    process.env.NEXT_PUBLIC_BUILD_TIME ??= new Date().toISOString();

    const { collectWikiData } = await import('@/lib/wiki/collectWikiData');
    const { renderWikiHome } = await import('@/lib/wiki/renderWikiHome');

    // Nothing in docs/wiki is committed, so a fresh checkout has no folder.
    fs.mkdirSync(path.dirname(WIKI_HOME), { recursive: true });
    fs.writeFileSync(WIKI_HOME, renderWikiHome(collectWikiData()));
    console.log(`Generated ${path.relative(process.cwd(), WIKI_HOME)}.`);
}

main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
});
