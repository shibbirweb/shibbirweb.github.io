import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TerminalSegmentView from '@/components/layout/MiniTerminal/TerminalWindow/TerminalSegmentView';
import {
    commandSegment,
    linkSegment,
    textSegment,
} from '@/components/layout/MiniTerminal/commands/segments';
import { toneClassNames } from '@/components/layout/MiniTerminal/TerminalWindow/toneClassNames';

describe('TerminalSegmentView', () => {
    it('colours text by its tone', () => {
        render(
            <TerminalSegmentView
                segment={textSegment('oops', 'error')}
                onRunCommand={() => {}}
            />
        );

        expect(screen.getByText('oops').className).toBe(toneClassNames.error);
    });

    it('renders a link', () => {
        render(
            <TerminalSegmentView
                segment={linkSegment('Uses', '/uses')}
                onRunCommand={() => {}}
            />
        );

        expect(screen.getByRole('link', { name: 'Uses' })).toHaveAttribute(
            'href',
            '/uses'
        );
    });

    it('runs a command when clicked', () => {
        const onRunCommand = vi.fn();
        render(
            <TerminalSegmentView
                segment={commandSegment('about', 'goto about')}
                onRunCommand={onRunCommand}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'about' }));

        expect(onRunCommand).toHaveBeenCalledWith('goto about');
    });
});
