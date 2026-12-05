import { describe, expect, it } from 'vitest';
import { parseFileTree, renderFileTree } from '@/lib/fileTree';

const PLAN_TREE = [
    'docs/plan/multi-currency/',
    '    README.md                # the rules and the parts',
    '    part-01-touchpoints.md',
    '    results/                 # shared files',
    '        touchpoints.md',
].join('\n');

describe('parseFileTree', () => {
    it('nests entries by indentation and reads the notes', () => {
        expect(parseFileTree(PLAN_TREE)).toEqual([
            {
                name: 'docs/plan/multi-currency/',
                isFolder: true,
                note: undefined,
                children: [
                    {
                        name: 'README.md',
                        note: 'the rules and the parts',
                        isFolder: false,
                        children: [],
                    },
                    {
                        name: 'part-01-touchpoints.md',
                        note: undefined,
                        isFolder: false,
                        children: [],
                    },
                    {
                        name: 'results/',
                        note: 'shared files',
                        isFolder: true,
                        children: [
                            {
                                name: 'touchpoints.md',
                                note: undefined,
                                isFolder: false,
                                children: [],
                            },
                        ],
                    },
                ],
            },
        ]);
    });

    it('treats an entry with children as a folder even without a trailing slash', () => {
        const [root] = parseFileTree('src\n    index.ts');

        expect(root.isFolder).toBe(true);
        expect(root.children.map((child) => child.name)).toEqual(['index.ts']);
    });

    it('keeps a trailing-slash entry with no children as an empty folder', () => {
        const [root] = parseFileTree('empty/');

        expect(root).toMatchObject({ isFolder: true, children: [] });
    });

    it('counts a tab as four spaces and skips blank lines', () => {
        const [root] = parseFileTree('app/\n\n\tpage.tsx\n    layout.tsx');

        expect(root.children.map((child) => child.name)).toEqual([
            'page.tsx',
            'layout.tsx',
        ]);
    });

    it('returns to a shallower level after a deep one', () => {
        const roots = parseFileTree(
            ['a/', '    b/', '        c.md', '    d.md', 'e.md'].join('\n')
        );

        expect(roots.map((node) => node.name)).toEqual(['a/', 'e.md']);
        expect(roots[0].children.map((node) => node.name)).toEqual([
            'b/',
            'd.md',
        ]);
    });

    it('keeps a # without whitespace before it as part of the name', () => {
        const [root] = parseFileTree('c#-notes.md');

        expect(root).toMatchObject({ name: 'c#-notes.md', note: undefined });
    });
});

describe('renderFileTree', () => {
    it('renders on the code-block surface with the spotlight attribute', () => {
        const html = renderFileTree(PLAN_TREE);

        expect(html).toMatch(
            /^<figure class="code-block file-tree not-prose" data-spotlight-surface="true">/
        );
        expect(html).toContain('<span class="code-block__lang">Folder</span>');
    });

    it('moves a single root folder into the bar as its path', () => {
        const html = renderFileTree(PLAN_TREE);

        expect(html).toContain(
            '<span class="code-block__path">docs/plan/multi-currency/</span>'
        );
        expect(html).not.toContain(
            '<span class="file-tree__name">docs/plan/multi-currency/</span>'
        );
    });

    it('keeps several roots in the body and leaves the bar without a path', () => {
        const html = renderFileTree('src/\n    a.ts\nREADME.md');

        expect(html).not.toContain('code-block__path');
        expect(html).toContain('<span class="file-tree__name">src/</span>');
        expect(html).toContain(
            '<span class="file-tree__name">README.md</span>'
        );
    });

    it('makes a folder with children an open details with a chevron', () => {
        const html = renderFileTree(PLAN_TREE);

        expect(html).toContain(
            '<details open><summary class="file-tree__row"><svg class="file-tree__chevron"'
        );
        expect(html).toContain('<span class="file-tree__name">results/</span>');
    });

    it('gives an empty folder a plain row with no chevron', () => {
        const html = renderFileTree('root/\n    empty/\n    file.md');

        expect(html).not.toContain('<details');
        expect(html).not.toContain('file-tree__chevron');
        expect(html).toContain('file-tree__icon--folder');
    });

    it('writes each note beside its name', () => {
        expect(renderFileTree(PLAN_TREE)).toContain(
            '<span class="file-tree__name">README.md</span><span class="file-tree__note">the rules and the parts</span>'
        );
    });

    it('sizes each level to its longest name and flags levels with folders', () => {
        const html = renderFileTree(PLAN_TREE);

        expect(html).toContain(
            '<ul class="file-tree__list file-tree__list--has-folders" style="--file-tree-name-width: 22">'
        );
        expect(html).toContain(
            '<ul class="file-tree__list" style="--file-tree-name-width: 14">'
        );
    });

    it('escapes names and notes', () => {
        const html = renderFileTree('<b>.md  # a & b');

        expect(html).toContain('&lt;b&gt;.md');
        expect(html).toContain('a &amp; b');
        expect(html).not.toContain('<b>');
    });
});
