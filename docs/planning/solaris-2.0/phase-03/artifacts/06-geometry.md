# 06 — Geometry & Surfaces (03E)

> Language: English.

## 1. Radius scale (extended, not renamed)

- `none 0 / sm 2px / md 4px / control 6px (new) / lg 8px / dialog 10px (new) / xl 12px / 2xl 16px / full 9999px`.
- Mapping (§3.4): checkbox 2px → `sm` (already default in `checkbox.component.scss:6`); small controls 4px → `md`; default controls 6px → `control` (opt-in; component defaults unchanged in this phase); cards 8px → `lg`; dialogs/larger 10px → `dialog` (opt-in); radio circular → `full`; switch track/knob → `full`/capsule math (existing).
- Global customization preserved (override any `--solaris-radius-*`); no raw values in components (checkers PASS).

## 2. Borders

- Widths `1–4px` + style default preserved. Decorative vs functional distinction: interactive boundaries use `default/strong` or semantic borders; structural surfaces use `subtle`.
- Engraved (button solid neutral): 1px `inverse-subtle/muted` border on `inverse` face (see T-06); no dimensional shift (width already 1px); flat (ghost, border 0/transparent), outline (1px semantic/neutral), tonal/surface preserved. No new public variant.
- Focus: 2px (3px HC) `primary-solid` outline-offset 2px; dark uses `primary-solid-hover`; functional contrast validated (5.79/4.00/11.22/9.21 vs 3.0).

## 3. Elevation & surfaces

- Shadows `xs–2xl` + dark/HC overrides preserved; borders-first hierarchy (contrast/borders/composition before shadows); no gradients/blur/glassmorphism introduced; overlays/dialogs not redesigned.
- Foundations for callouts (§3.8): neutral surface + full discreet border + contained radius + optional icon/title — to be applied in owning phase; no left-stripe default introduced here.
- Switch capsule: track `border-radius: height/2`, thumb `radius-full` with `width > height` (already elongated: `thumb-width = thumb-size + spacing-5`); 52×24/28×18 refs map proportionally via spacing ladder (no hardcoded px in components); active neutral (`neutral-text-body` track when `data-color='neutral'`); on/off indicator configurable via existing `custom` + thumb-content slots; state identifiable beyond color (position + content + border).

## 4. Non-goals

- No overlay/dialog redesign; no new shadow scale; no glass/filter expansion.
