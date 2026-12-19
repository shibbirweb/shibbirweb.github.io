import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useTerminalSession } from '@/components/layout/MiniTerminal/TerminalWindow/hooks/useTerminalSession';
import { isScrollSyncLocked } from '@/components/layout/scrollSyncLock';
import type { TerminalEntry } from '@/components/layout/MiniTerminal/types';
import { getActivePageEffect } from '@/components/animations/PageEffects/pageEffect';
import { lineText, sampleArticles } from '@tests/helpers/terminal';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({
    useRouter: () => ({ push }),
}));

function renderSession() {
    const onClose = vi.fn();
    const hook = renderHook(() =>
        useTerminalSession({ articles: sampleArticles, onClose })
    );
    return { ...hook, onClose };
}

/** An entry's output as plain text, laid out `columns` wide. */
function entryText(entry: TerminalEntry, columns = 80): string {
    return entry.layoutLines(columns).map(lineText).join('\n');
}

describe('useTerminalSession', () => {
    beforeEach(() => {
        push.mockReset();
    });

    it('opens with the welcome message', () => {
        const { result } = renderSession();

        expect(result.current.entries).toHaveLength(1);
        expect(result.current.entries[0].commandLine).toBeUndefined();
        expect(entryText(result.current.entries[0])).toContain('help');
    });

    it('records each command line and its output', () => {
        const { result } = renderSession();

        act(() => result.current.run('  whoami  '));

        const entry = result.current.entries[1];
        expect(entry.commandLine).toBe('whoami');
        expect(entryText(entry)).toContain('guest');
    });

    it('lays an entry out for whatever width it is given', () => {
        const { result } = renderSession();
        act(() => result.current.run('help'));
        const entry = result.current.entries[1];

        // Tables are laid out to the width; plain lines (help's footer) are
        // left for the browser to wrap between words.
        const widestTable = (columns: number) =>
            Math.max(
                ...entry
                    .layoutLines(columns)
                    .map(lineText)
                    .filter((text) => /^[┌│├└]/.test(text))
                    .map((text) => text.length)
            );

        expect(widestTable(40)).toBeLessThanOrEqual(40);
        expect(widestTable(100)).toBeGreaterThan(40);
    });

    it('navigates for goto, holding the section sync for hash links', () => {
        const { result } = renderSession();

        act(() => result.current.run('goto skills'));

        expect(push).toHaveBeenCalledWith('/#skills');
        expect(isScrollSyncLocked()).toBe(true);
    });

    it('navigates only once, however often the entry is laid out', () => {
        const { result } = renderSession();
        act(() => result.current.run('goto uses'));

        result.current.entries[1].layoutLines(40);
        result.current.entries[1].layoutLines(90);

        expect(push).toHaveBeenCalledTimes(1);
    });

    it('switches the theme', () => {
        const { result } = renderSession();

        act(() => result.current.run('theme dark'));

        expect(document.documentElement.dataset.theme).toBe('dark');
        expect(window.localStorage.getItem('theme')).toBe('dark');
    });

    it('switches the page effect for this visit, without saving it', () => {
        const { result } = renderSession();
        const pageEffectChanges = vi.fn();
        window.addEventListener('pageeffectchange', pageEffectChanges);
        const storedItemCount = window.localStorage.length;

        act(() => result.current.run('effect winter'));

        expect(getActivePageEffect()).toBe('winter');
        expect(pageEffectChanges).toHaveBeenCalledOnce();
        expect(window.localStorage.length).toBe(storedItemCount);
        window.removeEventListener('pageeffectchange', pageEffectChanges);

        act(() => result.current.run('effect none'));

        expect(getActivePageEffect()).toBe('none');
    });

    it('tells the effect command about reduced motion', () => {
        const { result } = renderSession();
        const matchMedia = vi.spyOn(window, 'matchMedia').mockImplementation(
            (query: string) =>
                ({
                    matches: query === '(prefers-reduced-motion: reduce)',
                    media: query,
                    addEventListener: () => {},
                    removeEventListener: () => {},
                }) as unknown as MediaQueryList
        );

        act(() => result.current.run('effect'));

        expect(entryText(result.current.entries[1])).toContain(
            'Current effect: none'
        );
        matchMedia.mockRestore();
    });

    it('clears the screen without recording an entry', () => {
        const { result } = renderSession();
        act(() => result.current.run('about'));

        act(() => result.current.run('clear'));

        expect(result.current.entries).toEqual([]);
    });

    it('closes on exit', () => {
        const { result, onClose } = renderSession();

        act(() => result.current.run('exit'));

        expect(onClose).toHaveBeenCalledOnce();
    });

    it('feeds history its own command line', () => {
        const { result } = renderSession();
        act(() => result.current.run('about'));

        act(() => result.current.run('history'));

        const text = entryText(result.current.entries[2]);
        expect(text).toContain('1  about');
        expect(text).toContain('2  history');
    });
});
