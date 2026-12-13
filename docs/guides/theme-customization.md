# Solaris UI — Theme Customization

## How theming works

Solaris uses CSS custom properties (tokens) for all visual properties. Themes are sets of token values applied via CSS selectors:

```scss
:root,
[data-theme='light'] {
  /* light tokens */
}
[data-theme='dark'] {
  /* dark tokens */
}
[data-theme='high-contrast'],
[data-theme='high-contrast-dark'],
[data-high-contrast='true'] {
  /* high-contrast tokens */
}
```

The default is `system`: with no `data-theme` attribute, light tokens apply,
except under `prefers-color-scheme: dark`, where dark tokens apply
automatically. Under `prefers-contrast: more` the system default resolves
to the high-contrast set, and dark plus increased contrast resolves to
high-contrast-dark. Set `data-theme` on a parent element to pin a scheme
for all children.

## Presets

The visual identity is a preset, orthogonal to the appearance mode above.
Obsidian is the default preset and stays implicit: elements without
`data-preset` render Obsidian. Graphite is opt-in per scope and becomes
the default only after the Button Pilot approval.

Graphite drives 57 token names and inherits the rest unchanged: the key
neutral ramp (page, default, sunken, overlay, heading/body/secondary text,
subtle/strong borders, button-group separators) becomes achromatic, the
primary family becomes monochromatic (with states and mono focus), and the
`success`, `warning` and `danger` families resolve to Graphite ramps
anchored on the recovered reference bases (light/dark): success
`#19734a`/`#4dd990`, warning `#facc15`/`#f5bc3d`, danger
`#b92b37`/`#ff7885`, each with hover, active, soft, border, foreground and
on-solid states. The remaining chromatic families (`info`, `accent`,
`violet`, `cyan`, `pink`) keep their full states. The remaining neutrals
(subtle backgrounds, hover/active/selected states, inverse, tertiary)
intentionally inherit the Obsidian base so no new values are invented; the
saturated Design Lab accents (Cobalt, Iris, Vermilion) stay experimental:
they map conceptually onto the existing families and introduce no library
family.

### Effective appearance contract

Four layers resolve the SSR and service defaults, from lowest to highest
precedence:

1. `SOLARIS_THEME_CONFIG` (DI): the server/customer default for `preset`,
   `density` and `colorScheme`. Read on initialization; SSR-safe. This is a
   default, not the rendered appearance.
2. `data-*-default` attributes on `<html>` (`data-preset-default`,
   `data-density-default`): per-request SSR overrides (cookie, profile).
   Beat the DI value and the CSS variable below.
3. `--solaris-preset-default` / `--solaris-density-default` CSS variables
   recorded by `solaris.theme()`: build-time defaults for hydration parity.
4. Live DOM scope: `data-preset` / `data-theme` / `data-density` on the
   closest ancestral scope (or the element itself). This alone decides what
   renders — provider config and SSR defaults never paint by themselves.

Without `data-preset` in the DOM, no Graphite token applies — the same
rule as the existing density default. The effective theme is always the
closest ancestral `data-theme` (or the system default); the preset never
re-encodes it through ancestor selectors, so nested scopes with opposite
themes and local-only theme or preset changes compose deterministically.
Explicit `SOLARIS_THEME_CONFIG` values win over the SSR attribute and the
CSS variable when resolving the service default; the attribute wins over
the CSS variable.

### 1. Enable the Graphite styles

```scss
@use '@educarehq/solaris-ui/styles/preset-graphite';
```

Without this import, `data-preset` attributes have no Graphite effect and
existing consumers ship byte-identical CSS.

### 2. Apply a preset globally or locally

```html
<html data-preset="graphite" data-theme="dark"></html>
```

```html
<section data-preset="graphite">
  <!-- Graphite tokens here -->
  <div data-preset="obsidian">
    <!-- restored to Obsidian here -->
  </div>
</section>
```

Several presets coexist in the same document, including nested scopes.
Overlays (dialog, tooltip, dropdown menu, popover, mega menu) preserve the
origin preset, theme, and density scope automatically; an overlay that
declares its own scope keeps it. Reused overlay elements re-resolve the
origin on every open, so simultaneous overlays from distinct origins stay
isolated and no computed styles are copied — only the scope attributes.

The `data-preset` attribute is the active mechanism: provider config and
the theme default only resolve the SSR default and service value. Without
the attribute in the DOM, no Graphite token applies — the same rule as the
existing density default.

Graphite adapts theme-independent defaults per scope: the `control`
radius resolves to 4px (Obsidian keeps 6px), the interface stack resolves
to Instrument Sans and the technical stack to IBM Plex Mono (Obsidian
keeps Geist), and surfaces stay flat with contextual overlay elevation.
Explicit consumer settings (`radius` inputs, `font-family` overrides,
`density` inputs) always keep precedence.

### 3. Configure the SSR default

```scss
@include solaris.theme(
  (
    preset: graphite,
    density: compact,
  )
);
```

This records `--solaris-preset-default` for server rendering. The client
resolves the preset as explicit `SOLARIS_THEME_CONFIG` preset, then the
`data-preset-default` attribute on `<html>`, then the CSS variable, then
Obsidian. Graphite pairs with `compact` and Obsidian pairs with `normal`
as configurable defaults.

The `solaris.theme()` mixin accepts `color-scheme` (`light | dark |
system | high-contrast | high-contrast-dark`), `density` (`compact |
normal | comfortable`), `radius` (`none | sm | md | control | lg | dialog |
xl | 2xl | full`), and
`motion` (`auto | reduce`). `motion: reduce` zeroes durations for users who
need still UI; the default `auto` leaves motion to the per-component
`prefers-reduced-motion` guards.

### Preset density defaults

`SolarisThemeService.density` resolves explicit config, then the
`data-density-default` attribute, then the CSS variable, then the preset
default: `compact` under Graphite, `normal` under Obsidian. Explicit
global, local, and per-instance settings always win; the preset default
only fills the gap. SSR apps pin the same value through the attribute or
the `theme()` mixin so the server and the client agree before hydration.

## Overriding individual tokens

Override any token in your own CSS:

```css
.my-component {
  --solaris-primary-solid: #7c3aed;
  --solaris-primary-solid-hover: #6d28d9;
  --solaris-primary-solid-active: #5b21b6;
}
```

All children of `.my-component` will use the overridden colors.

### Common overridable tokens

| Category | Example tokens                                                                                                                                                                   |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Colors   | `--solaris-primary-*`, `--solaris-neutral-*`, `--solaris-success-*`, `--solaris-warning-*`, `--solaris-danger-*`, `--solaris-info-*`, `--solaris-accent-*`, `--solaris-violet-*` |
| Spacing  | `--solaris-spacing-0` through `--solaris-spacing-18`                                                                                                                             |
| Radius   | `--solaris-radius-sm`, `--solaris-radius-md`, `--solaris-radius-lg`                                                                                                              |
| Font     | `--solaris-font-size-*`, `--solaris-font-weight-*`, `--solaris-font-family-*`                                                                                                    |
| Shadow   | `--solaris-shadow-sm`, `--solaris-shadow-md`, `--solaris-shadow-lg`                                                                                                              |
| Opacity  | `--solaris-opacity-*`                                                                                                                                                            |

## Creating a custom color scheme

### 1. Define your tokens

```css
[data-theme='brand'] {
  --solaris-neutral-page: #fafafa;
  --solaris-neutral-default: #ffffff;
  --solaris-neutral-subtle: #f5f3ff;
  --solaris-neutral-sunken: #ede9fe;
  --solaris-neutral-text-heading: #1e1b4b;
  --solaris-neutral-text-body: #312e81;
  --solaris-primary-solid: #7c3aed;
  --solaris-primary-solid-hover: #6d28d9;
  --solaris-primary-solid-active: #5b21b6;
  --solaris-primary-soft: #f5f3ff;
  --solaris-primary-foreground: #ffffff;
}
```

### 2. Apply to your app

```html
<html data-theme="brand"></html>
```

Or toggle programmatically:

```typescript
document.documentElement.setAttribute('data-theme', 'brand');
```

### 3. For dark variant, create a media query

```css
@media (prefers-color-scheme: dark) {
  [data-theme='brand'] {
    --solaris-neutral-page: #0f0a1a;
    --solaris-neutral-default: #1a1025;
    --solaris-neutral-text-body: #ddd6fe;
    /* ... */
  }
}
```

## Creating a full dark theme

Copy the pattern from `packages/angular/src/styles/token/color/_dark.scss`:

```scss
@mixin my-dark-tokens {
  --solaris-neutral-page: #0a0a0a;
  --solaris-neutral-default: #141414;
  --solaris-neutral-subtle: #1e1e1e;
  --solaris-neutral-text-heading: #f5f5f5;
  --solaris-neutral-text-body: #e0e0e0;
  /* ... override all tokens */
}

[data-theme='my-dark'] {
  @include my-dark-tokens;
}
```

## Adding new tokens

1. Add the token to the theme files in `packages/angular/src/styles/token/color/`
2. Add the token to any component SCSS that uses it
3. Update the component's docs to list the new token
4. If the token is a new category, add it to `token-rules.json`

## Fonts

Geist Sans (interface) and Geist Mono (technical text) ship with the package
and work with the standard setup — no Fontsource install, no CDN, no download:

1. Include the faces once in the application styles entry (same pattern as
   Fontsource), after the Solaris setup import:

```json
"styles": [
  "src/styles.scss",
  "node_modules/@educarehq/solaris-ui/styles/fonts/geist/geist-fonts.css"
]
```

2. Use the standard style setup (generated by `ng add`):

```scss
@use '@educarehq/solaris-ui/styles' as solaris;

@include solaris.core();

@include solaris.theme(
  (
    color-scheme: system,
    density: comfortable,
    radius: md,
    motion: auto,
  )
);
```

3. Body text resolves to Geist automatically via the stacks; keep a fallback:

```css
body {
  font-family: var(--solaris-font-family-sans), system-ui, sans-serif;
}
```

The browser fetches only the faces a rendered page actually uses
(`font-display: swap`); the URLs are relative, so subdirectory deployments
(`--base-href=/shop/`) resolve without extra configuration.

### Editorial serif (opt-in)

Geist Serif is declared in the same file but never fetched unless used. Opt in
per surface:

```css
.editorial {
  font-family: var(--solaris-font-family-serif), Georgia, serif;
}
```

### Custom fonts and disabling

Substitute any family by overriding the stacks (existing token mechanism):

```css
:root {
  --solaris-font-family-sans: 'My Sans', system-ui, sans-serif;
}
```

To stop shipping the bundled faces, omit the `geist-fonts.css` entry; the
stacks fall back gracefully. License: SIL OFL 1.1, full text in
`styles/fonts/geist/OFL-1.1.txt` of the published package.

### Source and packaging

The bundled Geist faces originate from the official `geist@1.9.2` npm
distribution ([upstream](https://github.com/vercel/geist-font)), under SIL
OFL-1.1. Sans and Mono use variable WOFF2 files with weights 100–900; Serif
uses the static Regular face at weight 400. `packages/angular/ng-package.json`
copies `src/styles/fonts/` to the package's `styles/fonts/`.

The CSS styles entry above preserves entry-relative font URLs. A Sass partial
is not an interchangeable loading mechanism: URL resolution depends on the
consumer's stylesheet location.

### Graphite fonts (opt-in)

Graphite resolves the interface stack to Instrument Sans and the technical
stack to IBM Plex Mono. The faces ship with the package and load only when
the consumer opts in — importing `preset-graphite` never fetches a font:

```json
"styles": [
  "src/styles.scss",
  "node_modules/@educarehq/solaris-ui/styles/fonts/graphite/graphite-fonts.css"
]
```

Availability is real, not synthesized: Instrument Sans is a variable face
with a 400–700 weight axis (no 300 cut upstream — Graphite titles use 400
where a lighter cut is wanted), and IBM Plex Mono ships as static Regular
(400) and Medium (500) cuts. Predominant weights are 400/500; the global
`--solaris-font-weight-thin` (300) token stays for Obsidian's Geist stack
and is never applied in Graphite scopes. Without the CSS entry, the stacks
fall back gracefully (`Geist`, system, monospace). License: SIL OFL 1.1,
full text in `styles/fonts/graphite/OFL-InstrumentSans.txt` and
`styles/fonts/graphite/OFL-IBMPlexMono.txt` of the published package; the
files are byte-identical to the pinned Design Lab assets
(`apps/design-lab/public/fonts/SOURCES.md`).

## SSR: matching density on server and client

`SolarisThemeService.density` resolves in this order: explicit
`SOLARIS_THEME_CONFIG` density, the `data-density-default` attribute on
`<html>`, the `--solaris-density-default` CSS custom property, then the
preset default (`compact` under Graphite, `normal` under Obsidian). The
`theme()` mixin emits the CSS variable only for an explicit `density`
(`compact | normal | comfortable`); with the default (`null`) the variable
is omitted so the preset default applies. The server cannot read computed
CSS, so SSR apps must provide one of the first two — otherwise the server
renders the preset default and hydration flashes to the real density.

In the consumer app, write the attribute on `<html>` with the same value
used in the `theme()` SCSS mixin. A server-side `APP_INITIALIZER` works:

```typescript
import { APP_INITIALIZER, DOCUMENT } from '@angular/core';
import { SOLARIS_DENSITY_DEFAULT_ATTRIBUTE } from '@solaris-ui/angular';

{
  provide: APP_INITIALIZER,
  multi: true,
  deps: [DOCUMENT],
  useFactory: (document: Document) => () => {
    document.documentElement.setAttribute(
      SOLARIS_DENSITY_DEFAULT_ATTRIBUTE,
      'compact',
    );
  },
}
```

The client reads the same attribute, so both sides agree before styles
load. When density varies per user, resolve the value per request (cookie
or profile) instead of hardcoding it.

## Best practices

- Override at the highest level possible (usually `:root` or `[data-theme]`)
- Never override component-level tokens directly — they derive from global tokens
- Use the browser DevTools to inspect which token a component is using
- Test your theme with all components that use the overridden tokens
- Keep token names consistent with the existing naming pattern
