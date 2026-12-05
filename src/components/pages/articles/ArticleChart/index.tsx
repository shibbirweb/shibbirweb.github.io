'use client';

import dynamic from 'next/dynamic';
import { createPortal } from 'react-dom';
import styles from '@/components/pages/articles/ArticleChart/ArticleChart.module.css';
import { useChartIslands } from '@/components/pages/articles/ArticleChart/hooks/useChartIslands';

// The chart code loads only on a page that has a chart. Until it arrives, a frame
// of the same height holds the space, so the table below does not jump.
const LineChart = dynamic(
    () => import('@/components/pages/articles/ArticleChart/LineChart'),
    {
        ssr: false,
        loading: () => (
            <div
                aria-hidden
                className={styles.placeholder}
            />
        ),
    }
);

/**
 * Upgrades the hidden `<pre class="chart">` blocks in the article body into
 * interactive line charts. Each one is portaled into its in-place host; this
 * component renders nothing of its own.
 */
export default function ArticleCharts() {
    const islands = useChartIslands();
    return (
        <>
            {islands.map(({ host, spec, key }) =>
                createPortal(<LineChart spec={spec} />, host, key)
            )}
        </>
    );
}
