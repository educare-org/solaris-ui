# 07 — Consumer Customization (03G)

> Language: English. Existing API preserved; no new provider/property/override mechanism.

## 1. Mechanisms (all pre-existing, verified)

- Theme: `data-theme` (light/dark/system/high-contrast/high-contrast-dark) + `ThemeService` + SSR attrs.
- Palettes/primary/semantic/interaction color: override any `--solaris-*-solid/soft/border/foreground/on-solid` in consumer CSS; `data-color='primary|success|…|custom'` + CSS vars for custom; neutral default preserved.
- Appearance: `data-appearance='solid|outline|ghost|tonal|surface|gradient'` (button) / `outline|surface` (checkbox/switch) — color × appearance independent (§3.3).
- Radius: override `--solaris-radius-*` (now incl. `control/dialog`); per-component `data-radius`.
- Typography: override `--solaris-font-family-*`; opt-in Geist via Fontsource/self-host (see `05-typography.md`).
- Density/spacing/elevation/borders: `data-density` + `--solaris-density-*`, `--solaris-spacing-*`, `--solaris-shadow-*`, `--solaris-border-*`.

## 2. Demonstrations (evidence in `10-validation.md`)

1. Default Solaris: neutral interactions (button/checkbox/radio/switch `color='neutral'` out of the box; no config).
2. Explicit primary app: `color='primary'` on actions/selections (existing contract, still works).
3. Custom radius app: `--solaris-radius-control: 4px` override (no internal edits).
4. Custom typography app: `--solaris-font-family-sans: 'Custom', sans-serif` (consumer stack wins).
5. Compact density app: `data-density='compact'` (existing 3×3 matrix).
6. Independent color×appearance: buttons matrix (neutral/primary/semantic × solid/outline/ghost/tonal/surface) rendered from existing contracts — Engraved neutral solid vs flat ghost vs outline, no new variant.

Default works with zero config; all customizations without editing internals.
