import type { ChangeEvent, FormEvent, KeyboardEvent } from 'react';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { usePromptInput } from '@/components/layout/MiniTerminal/TerminalWindow/hooks/usePromptInput';

function typed(value: string) {
    return { target: { value } } as ChangeEvent<HTMLInputElement>;
}

function keyEvent(key: string) {
    return {
        key,
        preventDefault: vi.fn(),
    } as unknown as KeyboardEvent<HTMLInputElement> & {
        preventDefault: ReturnType<typeof vi.fn>;
    };
}

function renderPrompt() {
    const onRun = vi.fn();
    const recallPrevious = vi.fn<() => string | null>(() => 'about');
    const recallNext = vi.fn<() => string | null>(() => '');
    const hook = renderHook(() =>
        usePromptInput({ onRun, recallPrevious, recallNext })
    );
    return { ...hook, onRun, recallPrevious, recallNext };
}

describe('usePromptInput', () => {
    it('runs the typed line on submit and clears the prompt', () => {
        const { result, onRun } = renderPrompt();
        const submit = {
            preventDefault: vi.fn(),
        } as unknown as FormEvent<HTMLFormElement>;

        act(() => result.current.onChange(typed('skills')));
        act(() => result.current.onSubmit(submit));

        expect(onRun).toHaveBeenCalledWith('skills');
        expect(result.current.value).toBe('');
    });

    it('swaps in history on Up and Down', () => {
        const { result } = renderPrompt();

        act(() => result.current.onKeyDown(keyEvent('ArrowUp')));
        expect(result.current.value).toBe('about');

        act(() => result.current.onKeyDown(keyEvent('ArrowDown')));
        expect(result.current.value).toBe('');
    });

    it('leaves the line and the caret alone when there is nothing to recall', () => {
        const { result, recallPrevious } = renderPrompt();
        recallPrevious.mockReturnValue(null);
        act(() => result.current.onChange(typed('draft')));
        const event = keyEvent('ArrowUp');

        act(() => result.current.onKeyDown(event));

        expect(result.current.value).toBe('draft');
        expect(event.preventDefault).not.toHaveBeenCalled();
    });

    it('ignores other keys', () => {
        const { result, recallPrevious, recallNext } = renderPrompt();

        act(() => result.current.onKeyDown(keyEvent('a')));

        expect(recallPrevious).not.toHaveBeenCalled();
        expect(recallNext).not.toHaveBeenCalled();
    });
});
