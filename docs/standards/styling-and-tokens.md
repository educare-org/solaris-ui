# Solaris UI — Styling and Tokens

## Styling stack

Solaris uses:

- SCSS;
- CSS custom properties;
- px-based design tokens;
- controlled theme providers.

Tailwind is forbidden inside the Solaris library.

## Unit strategy

Solaris uses a px-based typography, spacing, sizing, and radius strategy.

All design tokens are expressed in `px` so rendering is deterministic. Solaris is a library and cannot control the consumer's root font-size; a consumer who sets a custom root font-size (e.g. `62.5%`) would silently rescale `rem`-based components and break the intended layout. `px` values are immune to that.

WCAG 1.4.4 (Resize Text) is satisfied by page zoom, which scales `px`-based layouts in every modern browser.

## Token rule

Typography, spacing, sizing, and radius tokens must use `px`.

Relative units are allowed only where the relationship is required:

- `vw` / `dvh` for viewport-sized overlays (e.g. fullscreen dialog, toast container);
- `em` for `letter-spacing`, which is relative to the element's font-size;
- `%`, `fr`, and unitless values where appropriate.

Raw `rem` values are forbidden in component styles unless technically justified.

## Allowed customization

Consumers may customize Solaris through supported options only:

```txt
colorScheme: light | dark | system
density: compact | normal | comfortable
radius: none | sm | md | control | lg | dialog | xl | 2xl | full
preset: obsidian | graphite
```

`radius: xl | full` is forbidden on textual inputs (input, textarea, select,
date pickers). Textual fields allow only `none | sm | md | lg` (`md` is the
default); `xl` and `full` would break text clipping and touch affordance.
`xl | full` remain allowed elsewhere (badges, avatars, toggles).

Custom arbitrary values are not allowed unless explicitly supported.

Forbidden:

```txt
radius: "17.5px"
density: "random-density"
```

## Theme modes

Required:

- light;
- dark;
- system;
- reduced motion;
- compact density;
- normal density;
- comfortable density.

High contrast must be provisioned from the foundation.

## Preset scoping

The visual identity (preset) is orthogonal to the appearance mode
(`data-theme`), density (`data-density`), radius, and motion. The default
preset is Obsidian and stays implicit: no `data-preset` attribute means
Obsidian. Graphite is opt-in per scope through `data-preset="graphite"`.

Rules:

- Preset scopes are global (on `<html>`) and local (on any element).
- Multiple presets coexist in the same document; nested scopes restore
  their own preset explicitly (`data-preset="obsidian"` inside Graphite
  and vice versa).
- The effective theme is always the closest ancestral `data-theme` (or the
  system default). Preset styles never re-encode the theme through ancestor
  selectors: each theme scope publishes `--solaris-<preset>-*` prototypes
  and each preset scope aliases the public tokens to its own effective
  prototypes, so local-only theme changes and local-only preset changes
  compose and distant ancestors never conflict. Aliases live only on preset
  roots and on theme-carrying descendants; plain descendants inherit, so an
  intermediate `--solaris-*` customization keeps flowing to its children.
- Components consume only semantic and component tokens; they never
  branch on the active preset.
- Overlay content preserves the origin preset, theme, and density scope;
  an overlay that already declares its own scope is never overwritten, and
  reused overlay elements re-resolve the origin on every open.
- Density defaults follow the preset (`compact` under Graphite, `normal`
  under Obsidian); explicit global, local, and per-instance settings keep
  precedence.
- Graphite adapts the `control` radius to 4px and the interface/technical
  stacks to Instrument Sans / IBM Plex Mono; Obsidian keeps 6px and Geist.
  Scales, borders, shadows, and the focus treatment (2px + 2px offset,
  monochromatic; 3px in high contrast) are preserved.

## CSS rule

Components must not depend on application global styles except official Solaris setup.

## Consumer setup

Solaris must provide an explicit setup generator/schematic that creates or updates the consumer style setup.

Recommended consumer file:

```txt
src/styles/solaris.scss
```

Conceptual shape:

```scss
@use '@educarehq/solaris-ui/styles' as solaris;

@include solaris.core();

@include solaris.theme(
  (
    color-scheme: system,
    density: normal,
    radius: md,
  )
);
```

The exact API may evolve before implementation, but the rule remains:

Consumer customization must happen through documented setup contracts.

## Forbidden styling practices

- hardcoded component spacing;
- hardcoded component font sizes;
- hardcoded component radii;
- CSS classes for variants — use `data-size`, `data-color`, `data-variant`,
  `data-appearance`, `data-density` attributes instead;
- deep selectors against Solaris internals;
- CSS that depends on private DOM structure;
- global CSS leakage;
- color-only state communication.

## Token tiers

Three tiers, following Material 3 (`ref`/`sys`/`comp`), Primer
(`base`/`functional`/`component`) and Carbon (palette/theme/component-tokens):

- **Primitive** — raw scale values, no intent: `spacing-0…18`, palette
  swatches, `font-size-*` numeric steps. Never referenced by components.
- **Semantic** — intent for a use: `density-padding-*`, `primary-solid`,
  `font-size-display-*`, `layout-*`, `filter-*`, `breakpoint-*` (Sass-only,
  see below), `blur-*`. Components reference this tier.
- **Component** — per-component API (`--solaris-<comp>-*`, e.g.
  `--solaris-column-manager-width`, `--solaris-alert-radius`). Defaults must
  trace to semantic tokens, never to raw values. These names are public
  customization API: renaming one is a breaking change for consumers
  (e.g. Cohort).

## Breakpoints (Sass-only)

`var(--solaris-*)` is invalid inside `@media` / `@container` conditions
(media evaluation precedes custom property substitution). Breakpoints are
therefore Sass variables + mixins in `styles/mixins/_breakpoint.scss`
(`xs` 360, `sm` 480, `md` 640, `lg` 720, `xl` 768, `2xl` 1023), consumed as:

```scss
@use 'mixins/breakpoint' as solaris-breakpoint;

@include solaris-breakpoint.solaris-breakpoint-down('md') {
  // ...
}
```

`mixins/` is exposed via Sass load paths: `styleIncludePaths: ["src/styles"]`
in `ng-package.json` (lib), and `stylePreprocessorOptions.includePaths:
["packages/angular/src/styles"]` in app/storybook builders (showcase,
storybook). Component styles must use the short `'mixins/...'` form — never a
relative `../../..` traversal.

## Style file split (directives vs components)

`styles/_*.scss` and `lib/.../*.component.scss` are complementary, not
duplicated:

- `styles/_*.scss` holds what cannot live in a component stylesheet:
  directive hosts (`button`, `icon-button`, `input`, `textarea`, `popover`,
  `tooltip`, `loading-zone` — directives have no `styleUrls`), CDK overlay
  parts, and projected/prose content that must pierce encapsulation
  (`form-field` label/prefix, `rich-text-editor` area, `selection-card`
  slots, `toast` overlay).
- `lib/.../*.component.scss` holds host chrome only.

`token/` holds values only (`:root`). Mixins, functions and keyframes live
in `styles/mixins/`. New code must follow this split.

## Appearance semantics

`outline` has two intentional meanings. Do not mix them in new components:

- Transparent `outline` (no background): `button`, `icon-button`, `badge`,
  `alert`/`announcement`, `card`, `checkbox`, `radio`, `switch` (track),
  `selection-card` (unselected), `preview-code` (frame). Idle background is
  `transparent`; semantic `*-soft` tints apply only to `hover`/`active`.
  The border + background combination lives in another appearance.
- Opaque `outline` (background + visible border, never transparent):
  `toast`, `tooltip`, `popover`/`dropdown-menu`, `dialog`, `table`,
  `segmented-control`, `form-field` family (`input`, `textarea`, `select`,
  date pickers, `otp-input`, `file-upload`), `code-block`. These surfaces
  require an opaque background for readability; here `outline` itself is the
  border + background variant and `surface` is the same background without a
  strong border.

Canonical naming for border + background:

- `surface` is the canonical name for neutral border + background containers
  (`card`, `toast`, `popover`, `dialog`, `code-block`).
- `tonal` is reserved for semantic tinted backgrounds (`primary-soft`,
  `success-soft`, …) on components with a `data-color` axis (`badge`,
  `button`, `icon-button`). Legacy divergence is kept for compatibility:
  `badge`/`button` expose border + background as `tonal`, while `alert`
  exposes it as `surface` (`tonal` there means background without border).
  New components must follow the canonical rule above and document which
  `outline` family they belong to.
