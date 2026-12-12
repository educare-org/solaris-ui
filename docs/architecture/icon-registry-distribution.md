# Icon Registry & Distribution — D.1 Foundation, D.2 Renderer, D.3 Selective Distribution

Status: D.3 selective distribution implemented. Synthetic geometries
eliminated in D.2; the renderer consumes only provisioned definitions
through per-concept modules. Trilingual Showcase search and Icon Studio
stay deferred to D.4.

## Boundaries

- Authoring domain (`packages/icons/src/model`, `packages/icons/src/collection`,
  `tools/icons`). Framework-independent types, compiler, projections, review,
  and generated JSON artifacts for tooling. No Angular, no DOM, no browser
  globals. It ships no runtime consumed by applications.
- Canonical runtime
  (`packages/angular/src/lib/services/icon/runtime/`).
  Framework-independent pure logic (variant vocabulary, resolution,
  registry with freeze-on-register and no-overwrite, render-record helpers).
  No Angular, no DOM, no browser globals; a tools-side independence gate
  enforces the boundary. Single implementation: the former independent
  resolver/registry mirror was consolidated here because the published
  package compiles from a single root and cross-project source imports
  cannot ship inside it. No second package is published.
- Angular integration (registry service, `SOLARIS_ICON_DEFINITIONS`
  multi-token, `SOLARIS_ICON_CATALOG` token, `provideSolarisIcons`,
  `provideSolarisIconSet`, `provideSolarisIconConsumption`, renderer).
  The service and the renderer consume only provisioned definitions; the
  renderer holds no direct or transitive import of the full collection.
- Discovery data (`packages/icons/src/generated/*.metadata.json`,
  `*.search.*.json`, `*.review.json`, legacy Angular maps). Build-time and
  catalog tooling only. Never imported for rendering. The lightweight
  resolution catalog (`solaris-icons-catalog.ts`: the sorted concept-name
  list, no geometry, metadata, or availability) is the only
  collection-wide data provisioned at runtime, used solely to distinguish
  unknown concepts from known-but-unprovisioned ones.

Render concepts carry `name`, `availability`, and `artworks`. Metadata,
search indexes, and review states stay out of the runtime bundle.

## Resolution contract

- `resolveIconVariant(availability, requested, { strict })` is the single
  dedicated-art decision: dedicated availability resolves as requested;
  any non-dedicated availability resolves to Outline with `provenance:
fallback` by default, or to explicit unavailability (`resolved: null`)
  under `strict: true`.
- `resolveRegisteredIcon` distinguishes `unknown-concept` (not in the
  canonical catalog), `unregistered-concept` (known but absent from the
  selective registry), and `fallback-outline` / `strict-unavailable` for
  registered concepts without dedicated art. Results carry `requested`,
  `resolved`, `provenance` (`dedicated | fallback | unavailable`),
  `fallback`, and `available`.
- Synthetic availability is never dedicated art and is never emitted:
  generated availability is `dedicated | absent` only.
- Diagnostics use a per-call `onDiagnostic` handler. No global mutable
  state, no default console spam. Dedupe and throttling belong to the
  caller (dev tooling / Showcase).

## D.2 renderer migration

- Single data source, no second compiler: `tools/icons/build-icons.mjs`
  compiles once; `icon-render-projection.mjs` projects render records
  (`SOLARIS_ICON_RENDER_DATA`: per-variant viewBox, root presentation,
  ordered nodes with layer semantics, dedicated-only availability) into the
  Angular package. `check-generated.mjs` gates the new artifact
  byte-for-byte like every other generated file.
- Normative logic lives in the canonical runtime inside the distributed
  package (`packages/angular/src/lib/services/icon/runtime/`); D.3
  consolidated the former independent resolver/registry mirror there
  because the published package compiles from a single root. D.2 unifies
  the behavior contract: registry-first resolution (a registered custom concept
  is never refused for missing catalog membership), identical fallback and
  strict semantics on both sides.
- The renderer consumes render records verbatim by default: root
  presentation, hierarchy, paint order, per-element geometry, Fill/Dim
  semantics with provenance, own colors, and legacy viewBoxes. Local
  `id`/`url(#…)` references are namespaced per component instance
  (`SolarisIconInstanceIds`, request-scoped, SSR-safe ordering).
- Stroke precedence: explicit input → global config → authored variant
  base. Overrides scale explicitly authored per-element weights
  proportionally (single factor, no compounding in groups); variants
  without a valid stroke base and `stroke="none"` paint stay verbatim.
- Duotone customization is semantic-only on authored secondaries
  (Fill → fill + fill-opacity/opacity; Dim → stroke + opacity), preserving
  primaries, brand paint, and legacy-unconfirmed art. Absent base with an
  explicit zero opacity is honored; invalid color/opacity inputs are
  ignored predictably.
- Missing variants resolve to Outline (`isFallback()`, requested
  `data-variant` plus effective `data-effective-variant`); strict mode
  renders nothing (`data-unavailable`) with once-per-instance development
  diagnostics via the optional `onDiagnostic` handler (silent in
  production). Knockout, duotone-background, and every artificial
  geometric fallback were removed with the renderer paths that produced
  them.

## D.2 final renderer refinement (F01–F03)

- F01 own colors are per resolved artwork, never inferred from another
  variant: only concrete paint (neither `none` nor `currentColor`) counts
  as own colors. Inherited monochrome fill masses keep their authored
  presentation with the SVG default made explicit (`stroke: none`,
  width `0`), preserving the code-block language-glyph regression fix and
  `inheritColor` compatibility.
- F02 customization resolves effective layer roles through inheritance:
  secondary-annotated containers are never painted directly (no cumulative
  opacity), bare inheriting descendants are customized exactly once,
  explicit primary redefinitions and mask subtrees are never touched, and
  explicit own paint is preserved while opacity still applies.
- F03 stroke inputs are sanitized to finite positive numbers (zero,
  negative, `NaN`, and `Infinity` render verbatim); per-node scaling keeps
  two-decimal compensation; `absoluteStrokeWidth` applies
  `vector-effect: non-scaling-stroke` to each effective graphic element
  (no wrapper), verified in Chromium at 12/24/48px plus a non-24 viewBox.

## Synthesis removal (D.2)

- The compiler no longer derives `synthetic` availability
  (`availabilityForVariant` is file presence only); the three transitional
  geometries (bookmark solid/duotone, contrast solid) were eliminated
  coordinately in compiler, projections, review snapshots, previews, and
  artifacts. Generated availability is `dedicated | absent` only; the
  `synthetic` union member stays in the persisted domain types for
  compatibility and is never emitted.
- Legacy fields and types (`legacy` record, `class`, `availableVariants`
  shape, metadata maps) are preserved; they no longer advertise syntheses:
  bookmark lists `['outline']`, contrast `['outline', 'duotone']`.
- No approval was invalidated: synthetic variants were never approved;
  generated review data keeps 18 reviewed / 209 legacy with unchanged
  dedicated identities.
- Inventory holds: 227 concepts, 582 dedicated artworks.

## Provider direction

`provideSolaris` (compatibility: provisions the full collection) composes
domain providers; selective applications compose `provideSolarisIcons`
(`{ icons, extraIcons, defaults }`), `provideSolarisIconSet` (granular
multi-contributions with first-wins dedup and freeze), and
`provideSolarisIconConsumption` (opt-in `{ strict, onDiagnostic }`).
Fixed internal icon dependencies are self-provisioned by each component
through its own `providers`, so using a component never requires manual
registration; dynamic consumer-provided names follow the application
registry contract.

## Selective distribution (D.3)

- Granular definitions: `pnpm icons:build` projects one deterministic
  module per concept from the compiler (`packages/angular/icons/src/generated/icons/<name>.ts`,
  same bytes as the matching monolithic record plus the concept name),
  plus a generated barrel, the monolithic compatibility record (now a
  composition of the granular modules, so the bundle holds every
  definition exactly once), and the lightweight resolution catalog
  (sorted concept names only). `pnpm check-generated` gates every file
  byte-for-byte, including obsolete-file detection. Distribution boundary:
  the granular data ships in the `@educarehq/solaris-ui/icons`
  secondary entrypoint (same package, no independent publication); the
  main entrypoint keeps only references plus the unchanged legacy and
  compatibility surface, so the main FESM stays under the size limit
  (verified: 407.02 kB brotlied against the 420 kB gate).
- Renderer contract: consumes only injected provisioned definitions
  (component-level contributions first, then the registry); unknown vs
  unregistered is resolved against the provisioned catalog. `NO_VARIANT`
  icons (loader, dot, slash, ellipsis, ellipsis-vertical, grip-vertical)
  still force Outline. Strict mode and diagnostics are unchanged.
- Stability: provisioned concepts are deep-frozen at provision time and
  registration never overwrites (first-wins); the registry exposes
  `getRenderConcept` as the effective-definition retrieval. Custom
  definitions are validated and converted through the same security
  boundary as before.
- Renderer refinements (Chromium-verified with the real component):
  absolute stroke width applies `vector-effect: non-scaling-stroke` to
  each effective graphic element (constant painted thickness at
  12/24/48px, 24 and non-24 viewBoxes); Duotone Fill customizes fill paint
  and Dim customizes stroke paint with per-inheritance single application
  and no cumulative opacity; own-color detection covers concrete fill and
  stroke paint while preserving authored root strokes; inherited
  monochrome masses, optical compensations, masks/ids, and the code-block
  regression stay intact; fidelity evidence compares root presentation
  values with the canonical sources.
- SSR and hydration: resolution performs no DOM access; the renderer
  binds attributes only; instance IDs combine the application ID with a
  per-injector counter (isolated across applications and requests,
  deterministic per render order), so server and hydration output agree.
  Validated with real SSR followed by client hydration: repeated
  instances, dynamic creation, multi-application documents, and stable
  re-renders, preserving accessibility attributes and the sanitizer
  boundary.
- Benchmarks (real production builds, comparable configuration):
  B0 93.11 kB / B1 142.58 kB (1 concept) / B15 159.12 kB (15 concepts) /
  BC 441.91 kB initial (alert, table, option with self-provisioned
  internal dependencies: exactly 10 concepts, no manual registration) /
  BA 523.97 kB initial (full 227 concepts). Selective bundles contain
  only the selected definitions (marker evidence); lazy shiki language
  chunks emitted by the builder are unreferenced artifacts and never
  load. No size-limit change was required.

## Compatibility and risks

- Public setup entry `provideSolaris` keeps the full collection for
  compatibility; selective setups compose `provideSolarisIcons`,
  `provideSolarisIconSet`, and `provideSolarisIconConsumption` directly
  (documented in `docs/guides/icons.md`). `provideSolarisIcons()` without
  explicit `icons` provisions only custom definitions; the registry
  consumes exclusively provisioned definitions. `SolarisIconRegistryService`
  keeps `hasIcon`/`getIcon`/`registerIcon`/`registerIcons` and adds
  `getRenderConcept`; `SOLARIS_BUILT_IN_ICONS`,
  `SOLARIS_ICONS_METADATA`, `SOLARIS_SOLID_SVG`, `SOLARIS_DUOTONE_SVG`, and
  the serializer/sanitizer helpers are unchanged; the solid/duotone maps
  contain dedicated art only. New public surface is additive:
  `SOLARIS_FULL_ICON_SET` (secondary entrypoint), per-concept `SOLARIS_ICON_*` definitions
  (secondary entrypoint), per-component `SOLARIS_*_ICONS` presets
  (secondary entrypoint), `SOLARIS_ICON_DEFINITIONS`,
  `SOLARIS_ICON_CATALOG` tokens, `provideSolarisIcons`, `provideSolarisIconSet`,
  and canonical resolution aliases.
- Behavioral changes requiring migration notes: missing variants render
  Outline instead of knockout/duotone-background geometry (`isFallback()`
  now means Outline substitution); `strokeWidth` defaults to the authored
  variant weight instead of a fixed `2`; the `svg` element no longer
  carries generated mask/background layers for missing art; new inputs
  `secondaryColor`/`secondaryOpacity` and host markers
  `data-effective-variant`/`data-unavailable` are additive.
- Tree-shaking: the canonical runtime is pure and side-effect free and
  ships inside the distributed package; per-concept modules and the
  monolithic composition hold every definition exactly once. Discovery
  JSON and review data must not enter the render path or the
  selective-registration benefit is lost. Selective bundles were proven
  to contain only selected definitions.
- SSR: resolution performs no DOM access; the renderer binds attributes
  only (no `innerHTML`); instance IDs combine the application ID with a
  per-injector counter, so server, hydration, repeated instances,
  dynamic creation, and multi-application documents agree. Real SSR plus
  client hydration is covered; prerender alone is not treated as
  hydration proof.
