# Theme system

> **In short:** There are two themes, Light and Dark. A first-time visitor gets the theme their device is set to. Once they pick one, it is saved (in `localStorage` as `theme`) and wins over the device from then on. The theme is written to `<html data-theme="...">`, and CSS reads it.

## Files involved

All paths are under `src/components/layout/ThemeToggle/`.

| File                                | What it does                                                   |
| ----------------------------------- | -------------------------------------------------------------- |
| `theme.ts`                          | Core logic: read, save, resolve, apply, and subscribe.         |
| `ThemeScript.tsx`                   | Inline script in `<head>` that applies the theme before paint. |
| `hooks/useTheme.ts`                 | React hook: current theme plus `setTheme`.                     |
| `hooks/useResolvedTheme.ts`         | React hook: just `light` or `dark`.                            |
| `options.ts`                        | The two choices and their icons.                               |
| `ThemeSwitchButton.tsx`             | Desktop: round button (top right) that flips the theme.        |
| `src/components/icons/sun-moon.tsx` | The one icon that morphs between sun and moon.                 |
| `index.tsx`                         | Mobile: two button toggle inside the menu panel.               |
| `src/app/globals.css`               | Colour tokens and the `dark` variant.                          |

## How it works

```mermaid
flowchart TD
    A[Page starts loading] --> B[ThemeScript reads localStorage.theme]
    B --> C{light or dark?}
    C -- yes --> D[use it]
    C -- nothing saved --> E[check prefers-color-scheme]
    E --> D
    D --> F["html data-theme + color-scheme"]
    F --> G[CSS tokens switch]
    H[User picks a theme] --> I[useTheme.setTheme]
    I --> J[save, apply, notify]
    J --> K[themepreferencechange event]
    K --> L[Mermaid, giscus, hCaptcha re-render]
```

1. **Before paint**, `ThemeScript` resolves the theme and sets `data-theme` and `colorScheme` on `<html>`. No flash of the wrong theme.
2. **After hydration**, `useTheme` reads the theme from `<html>` and subscribes to changes.
3. **When the user picks**, `setTheme` saves the choice, applies it, and fires a `themepreferencechange` window event.
4. **`subscribe()`** in `theme.ts` listens to three things: that event, `storage` events from other tabs, and OS colour scheme changes. An OS change only matters while nothing is saved, because `resolveTheme()` always prefers the saved choice.

## CSS side

- `@custom-variant dark` in `globals.css` matches `[data-theme='dark']`. It also matches `prefers-color-scheme: dark` when there is no `data-theme` (no JavaScript).
- Main tokens: `--background` (`#ededed` light, `#0a0a0a` dark) and `--foreground` (`#171717` light, `#ededed` dark).
- `--background` and the section swell colours are registered with `@property`, so they fade over 400ms on a theme switch. Text colour snaps.
- CSS Modules that need their own dark values use this pair of selectors:

```css
:global(html[data-theme='dark']) .card {
    --glow: 16%;
}
@media (prefers-color-scheme: dark) {
    :global(html:not([data-theme])) .card {
        --glow: 16%;
    }
}
```

## The desktop switch

- **One click flips the theme.** There is no menu: `ThemeSwitchButton` calls `setTheme` with the other theme. Its name says what a click will do ("Switch to dark theme").
- **One icon morphs.** `SunMoon` draws the sun's core and the moon's disc with the same circle. For dark, the circle grows (`r` 4 to 9), a cutter circle slides in from the corner to carve the crescent (a `mask` hides the disc's outline under it, and its own edge is clipped to the disc), and the rays shrink and spin away. The change is a CSS transition on `r`, `cx` and `cy`, so a browser that cannot transition SVG geometry just switches. Reduced motion switches instantly.
- **Phones** keep the two-button `ThemeToggle` in the menu panel, with the separate sun and moon icons from `options.ts`.

## Who listens to theme changes

- **Mermaid and flow diagrams** render again with new colours.
- **giscus comments** get a `setConfig` message with the new theme CSS.
- **hCaptcha** in the contact form re-renders with the new theme.

## Good to know

- **There is no System option any more.** An old saved `system` value counts as "nothing saved", so those visitors simply follow their device again.
- **Keep `ThemeScript` and `theme.ts` in step.** The inline script copies the logic of `resolveTheme` and `applyTheme`.
- **Hooks start at `light`** to avoid a hydration mismatch, then read the real theme after mount.
- The offline page has its own copy of the theme script. See [Offline page](Offline-Page.md).

## Related pages

- [Root layout](Root-Layout.md)
- [Design system](Design-System.md)
