# Solaris UI — Icon System

> Artistic authority: `docs/standards/icon-design-standard.md` governs how
> icons are built, preserved, refined, redesigned, and approved. This guide
> describes usage of the current implementation only.

## Usage

```html
<solaris-icon name="check" />
<solaris-icon name="x" decorative />
<solaris-icon name="info" [decorative]="false" ariaLabel="Information" />
```

## Inputs

| Input                 | Type                          | Default     | Description                                                                                          |
| --------------------- | ----------------------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| `name`                | `string`                      | required    | Icon name from the registry                                                                          |
| `variant`             | `outline \| solid \| duotone` | `outline`   | Render variant, resolving to Outline when not authored                                               |
| `size`                | `number \| string`            | `undefined` | Host width/height (number is px)                                                                     |
| `strokeWidth`         | `number`                      | `undefined` | Overrides the authored variant weight, scaling explicit compensations proportionally                 |
| `absoluteStrokeWidth` | `boolean`                     | `false`     | Keeps stroke width constant when scaling                                                             |
| `secondaryColor`      | `string`                      | `undefined` | Overrides authored secondary layers only (Fill and Dim); ignored on legacy-unconfirmed and brand art |
| `secondaryOpacity`    | `number`                      | `undefined` | Secondary-layer opacity 0–1 (clamped); ignored on legacy-unconfirmed art                             |
| `decorative`          | `boolean`                     | `true`      | Hides icon from screen readers                                                                       |
| `ariaLabel`           | `string`                      | —           | Accessible label when not decorative                                                                 |
| `inheritColor`        | `boolean`                     | `true`      | Whether the icon inherits `currentColor`                                                             |

## Accessibility

Icons are decorative by default (`decorative` defaults to `true`):
`aria-hidden="true"` and `role="presentation"`. Use this when the icon is
purely visual and surrounding text already conveys the meaning.

Semantic icons require opting out: `[decorative]="false"` plus `ariaLabel`.
They render `role="img"` with the label. `ariaLabel` alone has no effect
while `decorative` is `true`. Icons inside buttons should stay decorative
when the button already has a text label.

Key-based labels (`ariaLabelKey`) are not supported yet. Semantic icons
take literal `ariaLabel` strings only; track key support as a follow-up
(see `docs/standards/i18n-standard.md`).

## Registering custom icons

### 1. Define the icon

```typescript
import type { SolarisIconDefinition } from '@educarehq/solaris-ui';

const myIcon: SolarisIconDefinition = {
  name: 'custom-star',
  viewBox: '0 0 24 24',
  elements: [{ type: 'path', d: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' }],
};
```

Supported element types: `path`, `circle`, `rect`, `line`, `polyline`, `polygon`.

### 2. Register via provider

```typescript
import { provideSolaris } from '@educarehq/solaris-ui';

export const appConfig = {
  providers: [provideSolaris({ icons: { extraIcons: [myIcon] } })],
};
```

### 3. Use in templates

```html
<solaris-icon name="custom-star" />
```

## Selective distribution

The renderer consumes only the definitions provisioned through dependency
injection. `provideSolaris()` keeps the full collection for compatibility.
Selective applications provision exactly the concepts they render:

```typescript
import { provideSolarisAccessibility, provideSolarisTheme, provideSolarisIcons } from '@educarehq/solaris-ui';
import { SOLARIS_ICON_CHECK, SOLARIS_ICON_X } from '@educarehq/solaris-ui/icons';
```

Granular per-concept definitions are generated deterministically by
`pnpm icons:build` from the compiler output (one module per concept, same
bytes as the matching monolithic record plus the concept name), and are
distributed through the `@educarehq/solaris-ui/icons` secondary
entrypoint — no second package is published. Provision them with
`provideSolarisIcons({ icons: [...] })` or compose sets with
`provideSolarisIconSet([...])`; contributions from multiple providers
compose with first-wins deduplication and are frozen against external
mutation. Concepts known to the catalog but absent from the registry
resolve as unregistered; unknown names resolve as unknown concepts.

Fixed internal icon dependencies ship with the components that render
them: using a Solaris component automatically provisions its fixed icons,
without manual registration. Dynamic consumer-provided names (for example
slider edges, switch thumbs, table header icons, dialog icons, code-block
languages) follow the application registry contract and must be
provisioned by the application.

Migration from the compatibility setup:

```typescript
// Before (full collection, unchanged behavior):
providers: [provideSolaris()];

// After (selective: shell providers plus exactly the needed icons):
providers: [...provideSolarisTheme(), ...provideSolarisAccessibility(), ...provideSolarisIcons({ icons: [SOLARIS_ICON_CHECK, SOLARIS_ICON_X] })];
```

Note: `provideSolaris()` always provisions the full collection, even when
explicit icons are passed through it, because its compatibility default
references the full set. True selective bundles compose the domain
providers directly as shown above.

Compatibility: `provideSolarisIcons()` without `icons` provisions only
custom `extraIcons` (possibly empty) plus the resolution catalog. It does
not provision the full collection. This preserves tree-shaking: importing
`SOLARIS_FULL_ICON_SET` restores the full set explicitly via
`provideSolarisIcons({ icons: SOLARIS_FULL_ICON_SET })` or via
`provideSolaris()`. Concepts known to the catalog but absent from the
registry resolve as unregistered and render nothing; unknown names resolve
as unknown concepts.

Multiple Angular applications sharing one document must configure a
distinct `APP_ID` per application (standard Angular practice); instance
identifiers combine the application ID with a per-injector counter, so
repeated instances stay isolated within and across applications.

Dynamic consumer-provided names used inside components (for example
table `column.icon` values) also follow the registry contract: with a
selective setup, provision every name the application may render, or
those cells resolve as unregistered and render nothing.

## Variants

- `outline`: line art with `currentColor`.
- `solid`: intentionally authored `currentColor` mass where dedicated art exists (ex: `heart`, `home`, `user`, `notification`); otherwise resolves to Outline.
- `duotone`: authored secondary layer at its original opacity behind line art where dedicated art exists (ex: `search`, `home`, `settings`); otherwise resolves to Outline.

A requested variant without authored art resolves to Outline by default
(`isFallback() === true`, host carries the requested `data-variant` and the
effective `data-effective-variant`). Opt into strict resolution with
`provideSolarisIconConsumption({ strict: true })` to render nothing instead,
marked with `data-unavailable`; development diagnostics are emitted once per
instance through the optional `onDiagnostic` handler (console warning by
default, silent in production).

Stroke weight follows the authored variant by default: `strokeWidth` input,
then `defaultStrokeWidth` config, then the authored root weight (ex: `1.75`
for the approved Outline pattern, with optical compensations such as the
`search` handle at `2.25`). An explicit override scales explicitly authored
per-element weights proportionally to the variant base; variants without a
valid stroke base keep their authored presentation verbatim. `secondaryColor`
and `secondaryOpacity` apply exclusively to authored secondary layers
(Fill sets fill paint and fill opacity, Dim sets stroke paint and opacity),
preserving primaries, brand colors, and legacy-unconfirmed art.

Global defaults via `SOLARIS_ICONS_CONFIG` (`defaultVariant`, `defaultStrokeWidth`, `defaultSize`).

Intentional variant availability is governed by
`docs/standards/icon-design-standard.md`; `availableVariants` reflects
authored art only.

## Built-in icons

Solaris ships built-in outline icons generated by `pnpm icons:build`
from `packages/icons/src/collection/*/outline.svg` plus dedicated
`solid.svg`/`duotone.svg` art and `packages/icons/src/collection/*/icon.json`
(categories, keywords PT/EN, class
`fillable|redrawable|stroke-only`, `availableVariants`). Solid/duotone art
coverage varies by icon — check `SOLARIS_ICONS_METADATA` or the registry
for a specific name instead of relying on counts.

Icons without dedicated Solid or Duotone art resolve to Outline
(`isFallback() === true`). Search by name, keywords, or aliases
(ex: `save` → `bookmark`).

No-mod icons (`loader`, `dot`, `slash`, `ellipsis`, `ellipsis-vertical`, `grip-vertical`) render outline in every variant, without fallback. Brand icons render own colors in every variant.

Detail icons (eye, file, files, filter, gear, layers, columns, folder, star, sun, moon, mic, share, link, etc.) use authored interior art: dots, pupils, document bodies, funnel, gear ring, top layer diamond, grid cells, cursor arrow, chain halves with secondary opacity.

Legacy `groups/*.ts` sources were removed; `SOLARIS_BUILT_IN_ICONS` is generated from `solaris-icons-generated.ts`. `SOLARIS_OUTLINE_SVG` is no longer exported; outline markup comes from the registry via `iconElementsToInner`.

To check if an icon exists at runtime:

```typescript
import { SolarisIconRegistryService } from '@educarehq/solaris-ui';

class MyComponent {
  private registry = inject(SolarisIconRegistryService);

  hasIcon = this.registry.hasIcon('custom-star');
}
```

## Animated icon

`solaris-animated-icon` renders an animated glyph for toggles (currently
the `menu` icon). It takes `name`, `active`, `ariaLabel`, and `decorative`
(`false` by default here — toggles convey state). The animation is
transform-only and ships the standard reduced-motion guard.

```html
<solaris-animated-icon name="menu" [active]="open" [decorative]="true" />
```

## Icon colors

The icon inherits the current text color via `currentColor`:

```css
.my-icon-container {
  color: var(--solaris-primary-solid);
}
```

To set a specific icon color, wrap it in an element with the desired color.

## Best practices

- Use existing built-in icons whenever possible
- Keep custom icons in a single file grouped by feature
- Use `decorative` for purely visual icons
- Always provide `ariaLabel` for icons that convey information
- Test icons at multiple sizes — use `font-size` on the parent to scale
- Prefer SVG paths over bitmap images for better scaling and theming
