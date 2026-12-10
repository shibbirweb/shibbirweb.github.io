import type { ChangeEvent, FormEvent, KeyboardEvent, RefObject } from 'react';
import { promptLabel } from '@/components/layout/MiniTerminal/contents';

/**
 * The live command line, inline at the end of the scrollback the way macOS
 * Terminal shows it: the zsh prompt, then the text being typed.
 */
export default function TerminalPrompt({
    inputRef,
    value,
    onChange,
    onSubmit,
    onKeyDown,
}: {
    inputRef: RefObject<HTMLInputElement | null>;
    value: string;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) {
    return (
        <form
            onSubmit={onSubmit}
            className="flex items-baseline gap-[1ch]"
        >
            <label
                htmlFor="mini-terminal-input"
                className="text-foreground shrink-0"
            >
                <span aria-hidden>{promptLabel}</span>
                <span className="sr-only">Command</span>
            </label>
            <input
                ref={inputRef}
                id="mini-terminal-input"
                type="text"
                value={value}
                onChange={onChange}
                onKeyDown={onKeyDown}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
                className="text-foreground caret-foreground min-w-0 grow bg-transparent p-0 outline-none"
            />
        </form>
    );
}
