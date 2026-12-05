import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ThemeSwitchButton from '@/components/layout/ThemeToggle/ThemeSwitchButton';

function prefersDarkScheme(matches: boolean) {
    vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
            ({
                matches:
                    query === '(prefers-color-scheme: dark)' ? matches : false,
                media: query,
                onchange: null,
                addEventListener: () => {},
                removeEventListener: () => {},
                addListener: () => {},
                removeListener: () => {},
                dispatchEvent: () => false,
            }) as unknown as MediaQueryList
    );
}

describe('ThemeSwitchButton', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('offers to switch to dark when the light theme is showing', () => {
        render(<ThemeSwitchButton />);

        const button = screen.getByRole('button', {
            name: 'Switch to dark theme',
        });
        expect(button).toHaveAttribute('title', 'Switch to dark theme');
    });

    it('is a plain button, not a menu trigger', () => {
        render(<ThemeSwitchButton />);

        const button = screen.getByRole('button');
        expect(button).not.toHaveAttribute('aria-haspopup');
        expect(button).not.toHaveAttribute('aria-expanded');
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('switches straight to dark on one click and saves the choice', async () => {
        const user = userEvent.setup();
        render(<ThemeSwitchButton />);

        await user.click(screen.getByRole('button'));

        expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
        expect(window.localStorage.getItem('theme')).toBe('dark');
        expect(
            screen.getByRole('button', { name: 'Switch to light theme' })
        ).toBeInTheDocument();
    });

    it('switches back to light on a second click', async () => {
        const user = userEvent.setup();
        render(<ThemeSwitchButton />);

        await user.click(screen.getByRole('button'));
        await user.click(screen.getByRole('button'));

        expect(document.documentElement).toHaveAttribute('data-theme', 'light');
        expect(window.localStorage.getItem('theme')).toBe('light');
    });

    it('follows a dark OS scheme on a first visit', () => {
        prefersDarkScheme(true);
        document.documentElement.dataset.theme = 'dark';

        render(<ThemeSwitchButton />);

        expect(
            screen.getByRole('button', { name: 'Switch to light theme' })
        ).toBeInTheDocument();
        expect(window.localStorage.getItem('theme')).toBeNull();
    });

    it('morphs one icon instead of swapping two', async () => {
        const user = userEvent.setup();
        render(<ThemeSwitchButton />);
        const button = screen.getByRole('button');

        expect(button.querySelectorAll('svg')).toHaveLength(1);
        await user.click(button);

        expect(button.querySelectorAll('svg')).toHaveLength(1);
        expect(button.querySelector('svg > circle')).toHaveAttribute('r', '9');
    });

    it('hides its icon from assistive tech', () => {
        render(<ThemeSwitchButton />);

        expect(screen.getByRole('button').querySelector('svg')).toHaveAttribute(
            'aria-hidden',
            'true'
        );
    });

    it('keeps in step with a theme change made elsewhere', () => {
        render(<ThemeSwitchButton />);

        act(() => {
            window.localStorage.setItem('theme', 'dark');
            window.dispatchEvent(new Event('themepreferencechange'));
        });

        expect(
            screen.getByRole('button', { name: 'Switch to light theme' })
        ).toBeInTheDocument();
    });
});
