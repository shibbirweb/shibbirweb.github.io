import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
    columnProbeLength,
    useTerminalColumns,
} from '@/components/layout/MiniTerminal/TerminalWindow/hooks/useTerminalColumns';
import {
    defaultTerminalColumns,
    minimumTerminalColumns,
} from '@/components/layout/MiniTerminal/contents';

/** A scrollback of the given width with 8px padding on each side. */
function scrollback(width: number) {
    const element = document.createElement('div');
    element.style.paddingLeft = '8px';
    element.style.paddingRight = '8px';
    Object.defineProperty(element, 'clientWidth', { value: width });
    return element;
}

/** A probe whose characters are `characterWidth` pixels wide. */
function probe(characterWidth: number) {
    const element = document.createElement('span');
    element.getBoundingClientRect = () =>
        ({ width: characterWidth * columnProbeLength }) as DOMRect;
    return element;
}

describe('useTerminalColumns', () => {
    it('measures the width in characters, holding one column back', () => {
        const { result } = renderHook(() =>
            useTerminalColumns(
                { current: scrollback(416) },
                { current: probe(8) }
            )
        );

        // (416 - 16 padding) / 8px = 50 characters, less one.
        expect(result.current).toBe(49);
    });

    it('never asks commands to fit fewer than the minimum', () => {
        const { result } = renderHook(() =>
            useTerminalColumns(
                { current: scrollback(100) },
                { current: probe(8) }
            )
        );

        expect(result.current).toBe(minimumTerminalColumns);
    });

    it('keeps the default until there is something to measure', () => {
        const { result } = renderHook(() =>
            useTerminalColumns({ current: null }, { current: null })
        );

        expect(result.current).toBe(defaultTerminalColumns);
    });
});
