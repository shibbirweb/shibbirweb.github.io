import { describe, expect, it } from 'vitest';
import { listHtmlPages, loadPage } from '@tests/build/helpers';
import {
    terminalShortcutAriaKeys,
    terminalShortcutLabel,
} from '@/components/layout/MiniTerminal/contents';

// The root layout renders the mini terminal's `>_` tab on every page. Only the
// tab is prerendered: the window is a browser-only lazy chunk (performance
// budgets check the chunk itself), so no exported page may carry its markup.
const pages = listHtmlPages().filter(
    (page) => page !== 'offline-fallback.html'
);

function launcherOn(page: string) {
    return loadPage(page).querySelector('button[aria-haspopup="dialog"]');
}

describe('mini terminal in the export', () => {
    it.each(pages)('%s ships the closed >_ tab', (page) => {
        const launcher = launcherOn(page);

        expect(launcher, page).not.toBeNull();
        expect(launcher?.getAttribute('aria-label')).toBe('Open terminal');
        expect(launcher?.textContent).toBe('>_');
    });

    it.each(pages)('%s advertises the Ctrl+` shortcut', (page) => {
        const launcher = launcherOn(page);

        expect(launcher?.getAttribute('aria-keyshortcuts')).toBe(
            terminalShortcutAriaKeys
        );
        expect(launcher?.getAttribute('title')).toContain(
            terminalShortcutLabel
        );
    });

    it.each(pages)('%s does not prerender the terminal window', (page) => {
        const document = loadPage(page);

        expect(
            document.querySelector('[role="dialog"][aria-label="Terminal"]')
        ).toBeNull();
        expect(document.querySelector('#mini-terminal-input')).toBeNull();
    });

    it.each(pages)('%s keeps the tab out of print', (page) => {
        expect(launcherOn(page)?.parentElement?.classList).toContain(
            'print:hidden'
        );
    });
});
