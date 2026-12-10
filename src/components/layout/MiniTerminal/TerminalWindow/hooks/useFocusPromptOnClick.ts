'use client';

import { useCallback, type MouseEvent, type RefObject } from 'react';

/**
 * Clicking anywhere in the terminal's body puts the cursor back in the prompt,
 * as macOS Terminal does, except when the click landed on a link or button or
 * finished selecting text (which focusing would clear).
 */
export function useFocusPromptOnClick(
    inputRef: RefObject<HTMLInputElement | null>
) {
    return useCallback(
        (event: MouseEvent<HTMLElement>) => {
            const target = event.target as HTMLElement;
            if (target.closest('a, button, input')) {
                return;
            }
            if ((window.getSelection()?.toString() ?? '') !== '') {
                return;
            }
            inputRef.current?.focus();
        },
        [inputRef]
    );
}
