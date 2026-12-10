import { act, fireEvent, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useTerminalOpenState } from '@/components/layout/MiniTerminal/hooks/useTerminalOpenState';

function renderOpenState() {
    const launcher = document.createElement('button');
    document.body.append(launcher);
    const launcherRef = { current: launcher };
    const hook = renderHook(() => useTerminalOpenState(launcherRef));
    return { ...hook, launcher };
}

function pressShortcut(options: KeyboardEventInit = {}) {
    fireEvent.keyDown(window, {
        key: '`',
        code: 'Backquote',
        ctrlKey: true,
        ...options,
    });
}

describe('useTerminalOpenState', () => {
    it('starts closed with no session, like a first visit', () => {
        const { result } = renderOpenState();

        expect(result.current.status).toBe('closed');
        expect(result.current.sessionKey).toBe(0);
    });

    it('opens a session and toggles between open and minimized', () => {
        const { result } = renderOpenState();

        act(() => result.current.toggle());
        expect(result.current.status).toBe('open');
        expect(result.current.sessionKey).toBe(1);

        act(() => result.current.toggle());
        expect(result.current.status).toBe('minimized');

        act(() => result.current.toggle());
        expect(result.current.status).toBe('open');
        expect(result.current.sessionKey).toBe(1);
    });

    it('starts a fresh session when reopened after a close', () => {
        const { result } = renderOpenState();

        act(() => result.current.toggle());
        act(() => result.current.close());
        expect(result.current.status).toBe('closed');

        act(() => result.current.toggle());
        expect(result.current.sessionKey).toBe(2);
    });

    it('hands focus back to the launcher once the window folds away', () => {
        const { result, launcher } = renderOpenState();

        act(() => result.current.toggle());
        act(() => result.current.minimize());

        expect(document.activeElement).toBe(launcher);
    });

    it('toggles on Ctrl+`, even from a text field', () => {
        const { result } = renderOpenState();
        const input = document.createElement('input');
        document.body.append(input);
        input.focus();

        act(() => pressShortcut());
        expect(result.current.status).toBe('open');

        act(() => {
            fireEvent.keyDown(input, {
                key: '`',
                code: 'Backquote',
                ctrlKey: true,
            });
        });
        expect(result.current.status).toBe('minimized');
    });

    it('matches the physical key, whatever character the layout types', () => {
        const { result } = renderOpenState();

        act(() => pressShortcut({ key: 'ö' }));

        expect(result.current.status).toBe('open');
    });

    it('ignores a bare backtick and other modifier combinations', () => {
        const { result } = renderOpenState();

        act(() => pressShortcut({ ctrlKey: false }));
        act(() => pressShortcut({ metaKey: true }));
        act(() => pressShortcut({ shiftKey: true }));
        act(() => pressShortcut({ altKey: true }));

        expect(result.current.status).toBe('closed');
    });
});
