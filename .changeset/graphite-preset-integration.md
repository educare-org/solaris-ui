---
'@educarehq/solaris-ui': minor
---

Add the Graphite preset as an opt-in preset scope alongside implicit Obsidian

- Add `token/color/_graphite.scss` with light, dark, high-contrast and high-contrast-dark delta mixins (achromatic neutrals, monochromatic primary, inherited chromatic families) and `styles/_preset-graphite.scss` as an opt-in entry emitting `[data-preset='graphite']` and `[data-preset='obsidian']` scopes for global and nested use, including system and pinned dark and high-contrast variants.
- Extend `solaris.theme()` with an additive `preset` option that records `--solaris-preset-default` for SSR parity; existing consumers without `preset` keep byte-identical output.
- Add `SolarisPreset` (`obsidian | graphite`), `SolarisThemeConfig.preset`, `SolarisThemeService.preset` (explicit config, `data-preset-default` attribute, CSS variable, then `obsidian`) and `SOLARIS_PRESET_DEFAULT_ATTRIBUTE`, plus `applyOverlayThemeContext` which copies the origin `data-preset`/`data-theme` scope onto dialog, tooltip, dropdown-menu, popover and mega-menu overlay elements without overwriting independent overlay scopes.
- Obsidian remains the default during the transition; no public token was renamed and no chromatic family was removed.
