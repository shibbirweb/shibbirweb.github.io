import type { MouseEvent } from 'react';
import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useFocusPromptOnClick } from '@/components/layout/MiniTerminal/TerminalWindow/hooks/useFocusPromptOnClick';

function setup() {
    const input = document.createElement('input');
    document.body.append(input);
    const { result } = renderHook(() =>
        useFocusPromptOnClick({ current: input })
    );
    const clickOn = (target: Element) =>
        result.current({ target } as unknown as MouseEvent<HTMLElement>);
    return { input, clickOn };
}

describe('useFocusPromptOnClick', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        document.body.innerHTML = '';
    });

    it('puts the cursor in the prompt on a click in the body', () => {
        const { input, clickOn } = setup();

        clickOn(document.createElement('p'));

        expect(document.activeElement).toBe(input);
    });

    it('leaves links and buttons to do their own thing', () => {
        const { input, clickOn } = setup();
        const link = document.createElement('a');
        link.append(document.createElement('span'));

        clickOn(link.firstElementChild!);
        clickOn(document.createElement('button'));

        expect(document.activeElement).not.toBe(input);
    });

    it('keeps a text selection the click just made', () => {
        const { input, clickOn } = setup();
        vi.spyOn(window, 'getSelection').mockReturnValue({
            toString: () => 'selected',
        } as Selection);

        clickOn(document.createElement('p'));

        expect(document.activeElement).not.toBe(input);
    });
});
