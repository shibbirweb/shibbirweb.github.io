'use client';

import {
    useCallback,
    useState,
    type ChangeEvent,
    type FormEvent,
    type KeyboardEvent,
} from 'react';

/**
 * The prompt's typed text: Enter runs it and clears the line, Up and Down swap
 * in earlier command lines from the history.
 */
export function usePromptInput({
    onRun,
    recallPrevious,
    recallNext,
}: {
    onRun: (commandLine: string) => void;
    recallPrevious: () => string | null;
    recallNext: () => string | null;
}) {
    const [value, setValue] = useState('');

    const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
        setValue(event.target.value);
    }, []);

    const onSubmit = useCallback(
        (event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            onRun(value);
            setValue('');
        },
        [onRun, value]
    );

    const onKeyDown = useCallback(
        (event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') {
                return;
            }
            const recalled =
                event.key === 'ArrowUp' ? recallPrevious() : recallNext();
            if (recalled === null) {
                return;
            }
            event.preventDefault();
            setValue(recalled);
        },
        [recallPrevious, recallNext]
    );

    return { value, onChange, onSubmit, onKeyDown };
}
