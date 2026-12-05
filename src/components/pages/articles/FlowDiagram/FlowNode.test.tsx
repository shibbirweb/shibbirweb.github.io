import { render, screen } from '@testing-library/react';
import { ReactFlowProvider, type NodeProps } from '@xyflow/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import FlowNode, {
    type FlowDiagramNode,
    type FlowNodeData,
} from '@/components/pages/articles/FlowDiagram/FlowNode';
import type { FlowDirection } from '@/components/pages/articles/FlowDiagram/types';

function nodeData(direction: FlowDirection): FlowNodeData {
    return {
        label: 'Advisor',
        detail: 'reads only the files',
        tone: 'allowed',
        isSelected: false,
        isDimmed: false,
        hasDescription: true,
        direction,
    };
}

/**
 * Renders one box inside the React Flow store its handles read. Outside a full
 * canvas a handle has no node id, so React Flow warns; the warning is expected
 * here and silenced in beforeEach.
 */
function renderNode(direction: FlowDirection) {
    const props = {
        id: 'advisor',
        data: nodeData(direction),
    } as NodeProps<FlowDiagramNode>;
    return render(
        <ReactFlowProvider>
            <FlowNode {...props} />
        </ReactFlowProvider>
    );
}

function handlePositions(container: HTMLElement) {
    return Array.from(
        container.querySelectorAll<HTMLElement>('[data-handlepos]')
    ).map((handle) => handle.dataset.handlepos);
}

describe('FlowNode', () => {
    beforeEach(() => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('shows the label and the detail', () => {
        renderNode('LR');

        expect(screen.getByText('Advisor')).toBeInTheDocument();
        expect(screen.getByText('reads only the files')).toBeInTheDocument();
    });

    it('takes hops in on the left and out on the right in a left-to-right diagram', () => {
        const { container } = renderNode('LR');

        expect(handlePositions(container)).toEqual(['left', 'right']);
    });

    it('takes hops in on the top and out on the bottom in a top-to-bottom diagram', () => {
        const { container } = renderNode('TB');

        expect(handlePositions(container)).toEqual(['top', 'bottom']);
    });
});
