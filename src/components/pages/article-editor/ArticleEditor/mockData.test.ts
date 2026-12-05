import { describe, expect, it, vi } from 'vitest';
import { SAMPLE_DRAFT } from '@/components/pages/article-editor/ArticleEditor/mockData';
import { parseFlowDiagram } from '@/components/pages/articles/FlowDiagram/parseFlowDiagram';
import { parseChartSpec } from '@/lib/chartSpec';
import { renderMarkdown } from '@/lib/markdown';
import { scanMarkdown } from '@tests/content/markdownFences';

const fences = scanMarkdown(SAMPLE_DRAFT.body).fences;

function onlyFence(language: string): string {
    const matching = fences.filter((fence) => fence.language === language);
    expect(matching, `${language} fences in the example`).toHaveLength(1);
    return matching[0].body;
}

describe('SAMPLE_DRAFT, the "Load full example" article', () => {
    it('shows a top-to-bottom flow diagram that parses', () => {
        expect(parseFlowDiagram(onlyFence('reactflow')).direction).toBe('TB');
    });

    it('shows a line chart that parses', () => {
        expect(() => parseChartSpec(onlyFence('chart'))).not.toThrow();
    });

    it('shows a folder tree', () => {
        expect(onlyFence('tree')).toContain('/');
    });

    it('renders every new block through the production markdown', async () => {
        // The example also embeds a gist; unit tests never reach the network,
        // so it falls back to its plain link.
        vi.stubGlobal(
            'fetch',
            vi.fn(async () => {
                throw new Error('offline');
            })
        );
        const { html } = await renderMarkdown(SAMPLE_DRAFT.body);

        expect(html).toContain('<pre class="reactflow not-prose">');
        expect(html).toContain('<pre class="chart not-prose" hidden>');
        expect(html).toContain(
            '<figure class="code-block file-tree not-prose"'
        );
        expect(html).not.toContain('chart-error');
    });
});
