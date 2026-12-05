import { describe, expect, it } from 'vitest';
import { parseChartSpec } from '@/lib/chartSpec';
import { parseFileTree } from '@/lib/fileTree';
import {
    ARTICLES_DIRECTORY,
    WIKI_DIRECTORY,
    markdownFilesIn,
    readText,
    scanMarkdown,
} from '@tests/content/markdownFences';

// A ```chart block that does not parse shows its JSON source on the page instead
// of a chart (see renderChartBlock in markdown.ts), and a ```tree block with no
// entries renders an empty frame. Neither fails the build on its own, so every
// one the site ships is checked here.

function fencesIn(directory: string, relativeDirectory: string) {
    return markdownFilesIn(directory).flatMap((fileName) =>
        scanMarkdown(readText(directory, fileName)).fences.map((fence) => ({
            ...fence,
            location: `${relativeDirectory}/${fileName}:${fence.lineNumber}`,
        }))
    );
}

const allFences = [
    ...fencesIn(ARTICLES_DIRECTORY, 'content/articles'),
    ...fencesIn(WIKI_DIRECTORY, 'docs/wiki'),
];
const chartFences = allFences.filter((fence) => fence.language === 'chart');
const treeFences = allFences.filter((fence) => fence.language === 'tree');

describe('chart and tree blocks in content', () => {
    it('finds blocks to check', () => {
        expect(chartFences.length).toBeGreaterThan(0);
        expect(treeFences.length).toBeGreaterThan(0);
    });

    it('rejects a broken chart, so the checks below can fail', () => {
        expect(() => parseChartSpec('{ "title": "no series" }')).toThrow();
    });

    describe('```chart fences', () => {
        for (const { location, body } of chartFences) {
            it(`${location} parses`, () => {
                expect(() => parseChartSpec(body)).not.toThrow();
            });
        }
    });

    describe('```tree fences', () => {
        for (const { location, body } of treeFences) {
            it(`${location} lists at least one entry`, () => {
                expect(parseFileTree(body).length).toBeGreaterThan(0);
            });
        }
    });
});
