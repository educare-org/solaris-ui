---
'@educarehq/solaris-ui': patch
---

Correct the Graphite foundations composition, semantic ramps, and system contrast

- Stop aliasing public tokens on plain descendants inside preset scopes: aliases live only on preset roots and theme-carrying descendants, so intermediate `--solaris-*` customizations and custom `data-theme` scopes (including `brand`) keep flowing to their children. Nested Graphite/Obsidian scopes still restore their own prototypes explicitly.
- Drive the `success`, `warning`, and `danger` families with Graphite ramps anchored on the recovered reference bases (light/dark): success `#19734a`/`#4dd990`, warning `#facc15`/`#f5bc3d`, danger `#b92b37`/`#ff7885`, each with hover, active, soft, border, foreground, and on-solid states. High-contrast themes reuse the Obsidian base values; the remaining chromatic families stay inherited unchanged.
- Resolve the system default under `prefers-contrast: more` (and dark plus increased contrast to high-contrast-dark); the legacy `prefers-contrast: high` query is gone.
- Clarify the SSR default precedence (explicit config, then `data-*-default` attributes, then CSS variables) and that only live DOM scope decides the rendered appearance.
