---
'@educarehq/solaris-ui': minor
---

Resolve the Graphite preset composition, typography, geometry, and density foundations

- Replace ancestor `[data-theme] [data-preset]` selectors with per-element prototype aliases: each theme scope publishes `--solaris-<preset>-*` prototypes and every element in a preset scope resolves the public tokens against its own closest theme, so nested opposite themes and local-only theme or preset changes compose without distant conflicts. Obsidian scopes restore a coherent, test-enforced base.
- Add `data-density` to the overlay context propagation with stale tracking: reused overlays re-resolve the origin on every open, simultaneous overlays from distinct origins stay isolated, and statically declared overlay scopes are still preserved.
- Default density by preset in `SolarisThemeService` (`compact` under Graphite, `normal` under Obsidian) behind explicit config, attribute, and CSS variable precedence. `solaris.theme()` omits `--solaris-density-default` unless `density` is explicit so the preset default applies. Behavior change to note: adopting `data-preset="graphite"` without an explicit density now resolves compact controls (previously normal); pass `density: normal` explicitly to keep the old sizing.
- Ship Instrument Sans (variable 400-700, no 300 synthesis) and IBM Plex Mono (400/500) as an opt-in `styles/fonts/graphite` entry; Graphite scopes resolve the interface/mono stacks to them while Obsidian keeps Geist and custom fonts keep working.
- Adapt Graphite semantic defaults without touching scales or migrating components: `control` radius resolves to 4px, flat surfaces with contextual overlay elevation, subtle borders, and the monochromatic 2px + 2px external focus (3px in high contrast).
- Chromatic families stay inherited unchanged with full states; the saturated Design Lab accents (Cobalt, Iris, Vermilion) remain experimental and introduce no library family.
