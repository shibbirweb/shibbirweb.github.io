import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TerminalPrompt from '@/components/layout/MiniTerminal/TerminalWindow/TerminalPrompt';
import { promptLabel } from '@/components/layout/MiniTerminal/contents';

describe('TerminalPrompt', () => {
    it('labels the input "Command" and shows the zsh prompt', () => {
        render(
            <TerminalPrompt
                inputRef={createRef()}
                value=""
                onChange={() => {}}
                onSubmit={() => {}}
                onKeyDown={() => {}}
            />
        );

        expect(
            screen.getByRole('textbox', { name: 'Command' })
        ).toBeInTheDocument();
        expect(screen.getByText(promptLabel)).toHaveAttribute(
            'aria-hidden',
            'true'
        );
    });

    it('turns off autocorrect and spellcheck, as a shell would', () => {
        render(
            <TerminalPrompt
                inputRef={createRef()}
                value=""
                onChange={() => {}}
                onSubmit={() => {}}
                onKeyDown={() => {}}
            />
        );
        const input = screen.getByRole('textbox', { name: 'Command' });

        expect(input).toHaveAttribute('autocomplete', 'off');
        expect(input).toHaveAttribute('spellcheck', 'false');
        expect(input).toHaveAttribute('autocapitalize', 'none');
    });

    it('submits on Enter', () => {
        const onSubmit = vi.fn((event) => event.preventDefault());
        render(
            <TerminalPrompt
                inputRef={createRef()}
                value="help"
                onChange={() => {}}
                onSubmit={onSubmit}
                onKeyDown={() => {}}
            />
        );

        fireEvent.submit(screen.getByRole('textbox', { name: 'Command' }));

        expect(onSubmit).toHaveBeenCalledOnce();
    });
});
