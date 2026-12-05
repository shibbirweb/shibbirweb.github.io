import { describe, expect, it } from 'vitest';
import { guideGroups } from '@/components/pages/article-editor/ArticleEditor/WritingGuide/contents';
import { parseFlowDiagram } from '@/components/pages/articles/FlowDiagram/parseFlowDiagram';
import { parseChartSpec } from '@/lib/chartSpec';
import { parseFileTree } from '@/lib/fileTree';
import { renderMarkdown } from '@/lib/markdown';

const bodyEntries =
    guideGroups.find((group) => group.title === 'Body')?.entries ?? [];

function entry(label: string) {
    const found = bodyEntries.find((candidate) => candidate.label === label);
    if (!found) {
        throw new Error(`no "${label}" entry in the writing guide`);
    }
    return found;
}

/** The body of the one fenced block in a snippet. */
function fenceBody(snippet: string, language: string): string {
    const match = snippet.match(
        new RegExp(`^\`\`\`${language}\\n([\\s\\S]*?)\\n\`\`\`$`)
    );
    if (!match) {
        throw new Error(`snippet is not a single ${language} fence`);
    }
    return match[1];
}

describe('writing guide: diagram, chart and tree entries', () => {
    it('offers a flow diagram that parses and runs top to bottom', () => {
        const definition = parseFlowDiagram(
            fenceBody(entry('Flow diagram').snippet, 'reactflow')
        );

        expect(definition.direction).toBe('TB');
        expect(definition.scenarios.length).toBeGreaterThan(0);
        expect(entry('Flow diagram').note).toContain('direction: TB');
    });

    it('offers a line chart that parses', () => {
        const spec = parseChartSpec(
            fenceBody(entry('Line chart').snippet, 'chart')
        );

        expect(spec.series.length).toBeGreaterThan(0);
    });

    it('offers a folder tree with nested entries', () => {
        const [root] = parseFileTree(
            fenceBody(entry('Folder tree').snippet, 'tree')
        );

        expect(root.isFolder).toBe(true);
        expect(root.children.some((child) => child.isFolder)).toBe(true);
    });

    it('inserts exactly the snippet, followed by a newline', () => {
        for (const label of ['Flow diagram', 'Line chart', 'Folder tree']) {
            expect(entry(label).insert).toBe(`${entry(label).snippet}\n`);
        }
    });

    it('renders the chart and tree snippets through the production markdown', async () => {
        const { html } = await renderMarkdown(
            `${entry('Line chart').insert}\n${entry('Folder tree').insert}`
        );

        expect(html).toContain('<pre class="chart not-prose" hidden>');
        expect(html).toContain('<details class="chart-table">');
        expect(html).toContain('file-tree');
        expect(html).not.toContain('chart-error');
    });
});
