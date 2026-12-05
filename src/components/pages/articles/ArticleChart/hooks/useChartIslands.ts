'use client';

import { useEffect, useState } from 'react';
import { parseChartSpec, type ChartSpec } from '@/lib/chartSpec';

export interface ChartIsland {
    host: HTMLElement;
    spec: ChartSpec;
    key: string;
}

/**
 * Finds the hidden `<pre class="chart">` blocks emitted from Markdown, parses
 * each, and inserts an empty sibling to host the interactive chart, right before
 * the block's "Show the numbers" table. A block that does not parse is skipped
 * with a console error: the table still carries its numbers. Hosts are removed
 * on cleanup, so a re-mount (the editor preview re-renders) starts clean.
 */
export function useChartIslands(): ChartIsland[] {
    const [islands, setIslands] = useState<ChartIsland[]>([]);

    useEffect(() => {
        const blocks = Array.from(
            document.querySelectorAll<HTMLElement>('pre.chart')
        );
        if (blocks.length === 0) {
            return;
        }

        const hosts: HTMLElement[] = [];
        const next: ChartIsland[] = [];
        blocks.forEach((block, index) => {
            let spec: ChartSpec;
            try {
                spec = parseChartSpec(block.textContent ?? '');
            } catch (error) {
                console.error(error);
                return;
            }
            const host = document.createElement('div');
            block.after(host);
            hosts.push(host);
            next.push({ host, spec, key: `chart-island-${index}` });
        });
        setIslands(next);

        return () => {
            for (const host of hosts) {
                host.remove();
            }
            setIslands([]);
        };
    }, []);

    return islands;
}
