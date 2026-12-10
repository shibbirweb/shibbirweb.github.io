import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useCommandHistory } from '@/components/layout/MiniTerminal/TerminalWindow/hooks/useCommandHistory';
import { maxHistoryLength } from '@/components/layout/MiniTerminal/contents';

describe('useCommandHistory', () => {
    it('starts empty and recalls nothing', () => {
        const { result } = renderHook(() => useCommandHistory());

        expect(result.current.history).toEqual([]);
        expect(result.current.recallPrevious()).toBeNull();
        expect(result.current.recallNext()).toBeNull();
    });

    it('walks back and forward like a shell, ending on an empty line', () => {
        const { result } = renderHook(() => useCommandHistory());
        act(() => result.current.record('about'));
        act(() => result.current.record('skills'));

        let recalled: (string | null)[] = [];
        act(() => {
            recalled = [
                result.current.recallPrevious(),
                result.current.recallPrevious(),
                result.current.recallPrevious(),
                result.current.recallNext(),
                result.current.recallNext(),
            ];
        });

        expect(recalled).toEqual(['skills', 'about', 'about', 'skills', '']);
    });

    it('restarts recall from the newest line after a new command', () => {
        const { result } = renderHook(() => useCommandHistory());
        act(() => result.current.record('about'));
        act(() => {
            result.current.recallPrevious();
        });
        act(() => result.current.record('help'));

        let recalled: string | null = null;
        act(() => {
            recalled = result.current.recallPrevious();
        });

        expect(recalled).toBe('help');
    });

    it('keeps only the most recent lines', () => {
        const { result } = renderHook(() => useCommandHistory());

        act(() => {
            for (let index = 0; index < maxHistoryLength + 5; index += 1) {
                result.current.record(`command ${index}`);
            }
        });

        expect(result.current.history).toHaveLength(maxHistoryLength);
        expect(result.current.history[0]).toBe('command 5');
    });
});
