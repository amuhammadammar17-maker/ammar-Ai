---
name: Clerk shadcn theme setup
description: What is actually required to make @clerk/themes' shadcn preset render themed colors instead of falling back to defaults.
---

Using `theme: shadcn` from `@clerk/themes` in a Clerk `appearance` object is not enough by itself — the preset's default `variables` reference raw CSS custom properties like `var(--card)`, `var(--primary)`, etc. Clerk's internal color parser cannot resolve `var()` at the JS level and logs `Invalid color value: var(--x) ... using default value instead` for every variable the app doesn't explicitly override, silently falling back to Clerk's stock palette.

**Why:** the shadcn preset assumes the host app already defines those exact CSS variable names (shadcn/ui convention) at `:root`, and that `@clerk/themes/shadcn.css` is imported so Clerk's own stylesheet can read them via the cascade — but the JS-side appearance object still needs literal values (hex/hsl strings, not `var()`) for the variables Clerk computes at the JS level (colorPrimary, colorBackground, colorForeground, colorInput, colorInputForeground, colorDanger, colorMutedForeground, colorNeutral, etc.).

**How to apply:** when wiring `theme: shadcn`, always also pass a full `variables` object with literal color strings (see the clerk-auth skill's `setup-and-customization.md` for the exact key list), plus in `index.css`: a leading `@layer theme, base, clerk, components, utilities;` statement before `@import "tailwindcss"`, then `@import '@clerk/themes/shadcn.css';`, and in `vite.config.ts` pass `tailwindcss({ optimize: false })` — otherwise Tailwind v4's lightningcss optimizer reorders the layered CSS and Clerk UI breaks in production builds even if dev looks fine. The `var()` fallback warnings in the console for keys already covered by explicit `variables` overrides are expected Clerk internal noise (used only for derived-shade math) and are not blocking if the literal overrides are present and the page visually renders themed colors.
