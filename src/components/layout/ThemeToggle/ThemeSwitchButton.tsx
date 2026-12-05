'use client';

import { useTheme } from '@/components/layout/ThemeToggle/hooks/useTheme';
import SunMoon from '@/components/icons/sun-moon';
import type { Theme } from '@/components/layout/ThemeToggle/theme';

const oppositeTheme: Record<Theme, Theme> = {
    light: 'dark',
    dark: 'light',
};

/**
 * Desktop theme control: a round icon button fixed to the top-right that flips
 * straight between light and dark on each click. Its one SunMoon icon shows the
 * current theme and morphs from sun to moon (and back) as it switches. Its
 * name says what a click will do ("Switch to dark theme"). Hidden on mobile,
 * where the segmented ThemeToggle lives inside the menu panel instead.
 */
export default function ThemeSwitchButton() {
    const { theme, setTheme } = useTheme();
    const nextTheme = oppositeTheme[theme];
    const switchLabel = `Switch to ${nextTheme} theme`;

    return (
        <div className="fixed top-4 right-4 z-50 hidden md:block">
            <button
                type="button"
                onClick={() => setTheme(nextTheme)}
                aria-label={switchLabel}
                title={switchLabel}
                className="focus-ring border-foreground/10 bg-background/60 text-foreground/80 hover:text-foreground relative flex size-11 cursor-pointer items-center justify-center rounded-full border shadow-lg shadow-black/5 backdrop-blur-lg transition-colors"
            >
                <SunMoon
                    theme={theme}
                    aria-hidden="true"
                />
            </button>
        </div>
    );
}
