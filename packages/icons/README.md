# Solaris Icons — Authoring Domain

Framework-independent icon source of truth. SVG plus trilingual metadata,
organized by concept. No Angular, no build tooling, no distribution config
lives here; the current Angular pipeline consumes this directory through
`tools/icons/build-icons.mjs`.

## Layout

```text
packages/icons/src/collection/
  <icon-name>/
    outline.svg
    solid.svg      # only when dedicated art exists
    duotone.svg    # only when dedicated art exists
    icon.json
```

`<icon-name>` matches `^[a-z0-9-]+$` and is the concept identifier. It is
never duplicated inside `icon.json`: name, root `viewBox`, dedicated variant
availability, and geometry are inferred from the directory and SVG sources.

## `icon.json` schema

Required:

- `categories`: non-empty string array. Search facets, preserved verbatim.
- `description`: exactly `en-US`, `pt-BR`, `es-419`, each a non-empty string.
  Factual depiction of the artwork, not marketing copy.
- `keywords`: exactly `en-US`, `pt-BR`, `es-419`, each a non-empty unique
  string array. Every legacy keyword must survive in at least one locale.
- `provenance`: non-empty string. `"unknown"` unless per-concept authorship
  evidence exists. Never invent authorship, ownership, or licensing.

Optional (omit when empty):

- `aliases`: alternate names. Must not collide with concept names or other
  aliases.
- `artworkNotes`: factual geometry or identity notes (brand artwork,
  non-24 viewBox, shared artwork across identities).
- `deprecated`: boolean flag for superseded concepts.
- `replacement`: concept name replacing a deprecated one. Must exist and
  must not reference the concept itself.

Temporary compatibility (do not extend):

- `legacy`: `{ class, viewBox, availableVariants, keywords }`. Verbatim
  record of the pre-A.3 metadata, required by the current pipeline.
  `availableVariants` is the declared record; effective availability is
  inferred from shipped SVG files. Synthetic `fillable` derivation is
  pipeline behavior, never authored art.

## Projection to the Angular bundle

`tools/icons/build-icons.mjs` compiles the collection once with
`icon-compiler.mjs` and projects only the legacy-compatible subset into
the four Angular artifacts (`SOLARIS_ICONS_METADATA`,
`SOLARIS_GENERATED_ICONS`, solid/duotone maps):

- `categories`, `legacy.keywords` (+ name tokens), `aliases ?? []`,
  `legacy.class`, outline `viewBox`, computed effective availability.
- Dedicated variant markup is the verified source inner markup, reused
  byte-identically. The three synthetic geometries (bookmark solid,
  bookmark duotone, contrast solid) come from shared synthesis in
  `icon-angular-projection.mjs` and are never authored as SVGs.
- New translations and descriptions stay authoring-only; they are not
  auto-included in the bundle. The public contract is unchanged. No
  trilingual metadata or independent artifact is bundled into Angular.

`pnpm icons:build` regenerates deterministically (legacy filename ordering
preserved); `node tools/scripts/check-generated.mjs` gates synchronization
by comparing expected outputs byte-for-byte, independently of staging,
commits, or timestamps.

Four caret definitions carry corrected root presentation: the transitional
pipeline promoted the first inner `stroke`/`stroke-width`/`stroke-linejoin`
match to the definition root, while the compiler preserves only true root
attributes. The elements keep their explicit values, so rendered output is
unchanged.

## Domain model

Framework-independent icon contracts live in `src/model/` (types only, no
runtime, no Angular, no DOM, no browser globals):

- `icon-collection.types.ts`: persisted `icon.json` schema
  (`categories`, trilingual `description`/`keywords`, `provenance`, optional
  `aliases`, `artworkNotes`, deprecation, and the verbatim closed `legacy`
  record). The concept identifier is inferred from the directory and lives
  on the concept, never inside the metadata.
- `icon-variant.types.ts`: `outline | solid | duotone`, primary/secondary
  roles, `fill`/`dim` treatments, artwork availability
  (`dedicated | synthetic | absent`), runtime provenance (adds `fallback`),
  and the single-source `SolarisIconVariantAvailability` (outline is always
  `dedicated`). Runtime fallback is resolution behavior, never art
  availability.
- `icon-geometry.types.ts`: single ordered SVG node tree (`tag`, typed
  `attrs`, `children`, optional `semantics`). Document order is paint order,
  including nesting. Representable resources include `mask`, internal
  `id`/`url()` references, `transform`, group opacity, own colors, and
  legacy viewBoxes. Representing a resource never authorizes its rendering:
  the sanitizer allow-list is unchanged and no new SVG support is
  implemented here.
- `icon-layer.types.ts`: node semantics (`primary`, or `secondary` with a
  required `fill`/`dim` treatment). Absent semantics inherits the nearest
  annotated ancestor; the tree root defaults to primary. Unmarked nodes keep
  geometry compact while interleaved regions stay explicit.
- `icon-compiled.types.ts`: normalized representation. Each
  `SolarisIconVariantArtwork` carries its own `viewBox`, `rootPresentation`,
  `semanticsProvenance` (`authored` only when at least one node declares
  explicit semantics, otherwise `legacy-unconfirmed`), and node tree, so
  every dedicated file preserves its own attributes. The
  `SolarisIconConcept` aggregate binds `name` (directory-inferred),
  `metadata`, `availability`, and `artworks`.
- `icon-diagnostic.types.ts`: diagnostic contract (`severity`:
  `error | warning | human-review`, `rule`, `concept`, optional
  `variant`/`file`, `detail`).
- `icon-legacy.types.ts`: temporary compatibility (verbatim `legacy`
  record, synthetic `fillable` derivations, runtime fallbacks, variant
  resolution provenance). Do not extend.

Three planes stay separate: persisted collection metadata (as stored),
normalized compiled representation (as projected), and availability (single
source). Dedicated files, legacy synthetic derivations, and runtime
fallbacks are distinguished by provenance, never conflated. Trilingual
search data stays per locale; per-locale search data lives in
`src/generated/solaris-icons.search.<locale>.json`.

## Layer semantics (authoring convention)

Secondary regions are declared in authored SVG sources with:

- `data-layer="primary | secondary"`.
- `data-treatment="fill | dim"`, required on every explicit secondary
  declaration, forbidden elsewhere.

Elements without declaration inherit the nearest annotated ancestor; in new
sources the tree root is primary by default. Grouping, transforms, group
opacity, paint order, and interleaved primary/secondary regions are
preserved as authored, never reorganized by treatment. These attributes are
consumed by the compiler and never leak into geometric render attributes.

Legacy SVGs carry no such markup: their geometry and presentation are
preserved verbatim, with no invented secondary semantics. Do not add
markings to shipped files. Representing a secondary-capable shape without
markup is legacy-unconfirmed semantics, never an explicit layer claim.

## Compiler

The framework-independent compiler lives in `tools/icons/`
(`icon-compiler.mjs`, statically checked against the domain model with
`tsc --noEmit -p tools/icons/tsconfig.json`):

- `tools/icons/icon-source.mjs`: shared collection-source mechanisms
  (allow-lists, metadata validation, search locales, filename ordering).
- `tools/icons/icon-compiler.mjs`: structural parsing, root-attribute
  preservation per variant, hierarchy and paint-order preservation,
  semantic-layer representation, dedicated/synthetic availability
  derivation, structural interning, and `SolarisIconConcept` production.
  Sources are size-checked with `statSync` before reading and access
  failures are reported as diagnostics with the offending concept,
  variant, and file identified.
- `tools/icons/icon-angular-projection.mjs`: single projection from
  compiled concepts to the four Angular artifacts. The transitional
  dual-pipeline parsing was removed once parity was demonstrated.
- `tools/icons/icon-artifacts.mjs`: independent artifacts, trilingual
  search data, and the integrity manifest.
- `tools/icons/testing/`: full-collection compilation, availability
  agreement with the pipeline outputs, geometry fidelity, strict rejection
  of unauthorized structures, determinism, and conservative deduplication.

Rules: strict allow-list parsing (no new SVG support), per-variant root
attributes, no invented semantics for legacy sources, no automatic mask
conversion, no renderer, no definitive artifact generation. Frozen shared
node references are a memory optimization only: trees stay logically
independent, so sharing never merges presentation, grouping, or reference
contexts.

Processing limits (build-time hygiene, not artistic policy): SVG and
metadata sources are capped at 64 KiB, nesting at 32 levels, concept
directories hold only `icon.json` plus `outline`/`solid`/`duotone.svg`, and
the collection root holds only concept directories. Anything else fails
closed with the offending concept, variant, and file identified.

Internal references are validated as source integrity: ids are unique per
artwork, every local `url(#...)` resolves (mask references resolve to a
`<mask>` element), and external references are rejected. Resolution proves
the source is self-contained; per-instance isolation stays a renderer
responsibility and the model is not exposed to any runtime.

Conformance for new contributions (`icon-conformance.mjs`,
`checkNewContribution`): fixed automatable checks only — canonical Outline
root (`0 0 24 24`, weight 1.75, round finish or documented warning),
Fill/Dim consistency against the primary repaint with correct paint order,
identifier convention, and mandatory Outline. Fill accepts legitimate
optical compensation: an exact-geometry primary repaint after the
secondary layer passes; the same shape with adjusted coordinates yields a
`duotone-fill-geometry-compensation` warning for human verification from
rendered output (no leaks, no involuntary gaps, per the Icon Design
Standard); a Fill with no recognizable primary repaint yields a
`duotone-fill-without-primary` warning for the same human render review,
never a blocking error, because exact coordinate equality is a geometric
heuristic rather than a normative absolute (Icon Design Standard §2.2).
Only an inverted paint order stays an error
(`duotone-fill-primary-order`), since the secondary-before-primary order
is an explicit normative requirement (§4.3). Localized secondary regions
are allowed — each secondary region needs its own primary repaint, not a
full-icon twin. Findings use the diagnostic
contract with three severities: `error` (blocking), `warning` (conformance
doubt), `human-review` (the fixed Icon Design Standard §10.2 checklist —
automation never replaces artistic approval). `requiresHumanDecision`
returns true for any finding: warnings and human-review items block
auto-merge exactly like errors, and `errors.length === 0` is never an
approval. Legacy sources are grandfathered by compiler fidelity plus
pipeline-output agreement, never by loosening security: absence of markup
stays `legacy-unconfirmed` and never authorizes unproven customization.

## Generated artifacts

`pnpm icons:build` writes seven versioned independent artifacts to
`src/generated/` (deterministic 2-space JSON plus trailing newline,
concepts in filename order, no timestamps):

- `solaris-icons.compiled.json`: definitions (per-variant `viewBox`,
  `rootPresentation`, `semanticsProvenance`, node trees), availability
  (`dedicated | synthetic | absent`). No metadata duplication.
- `solaris-icons.variants.json`: lightweight identifier and variant
  manifest (`availability`, effective variants) for consumers that do not
  need geometry.
- `solaris-icons.metadata.json`: trilingual metadata (verbatim
  `categories`, `description`, `keywords`, `provenance`, optional
  `aliases`/`artworkNotes`/deprecation, closed `legacy` record).
- `solaris-icons.search.en-US.json`, `solaris-icons.search.pt-BR.json`,
  `solaris-icons.search.es-419.json`: per-locale search data (verbatim
  display texts plus `normalized` tokens).
- `solaris-icons.manifest.json`: `version`, concept and artwork counts,
  and per-file `sha256`/`bytes` integrity entries covering the other six
  files.

Serialization keeps shared subtrees expanded: interning
(`internEntries`, `internHits`) stays a memory optimization, while the
emitted JSON duplicates shared nodes by value. A `$ref`-style
deduplication was evaluated and rejected: it would add a custom parser
for consumers with negligible size benefit on this collection.

## Trilingual search

One entry per concept per locale (`en-US`, `pt-BR`, `es-419`): verbatim
`aliases`, `categories`, `description`, and `keywords` for display, plus a
`normalized` token array for matching. Tokens derive in relevance order
(identifier, aliases, keywords, categories, description words),
lowercased with diacritics stripped, deduplicated on first occurrence. No
search engine, fuzzy matching, UI, or ranking is implemented or implied.

## Synchronization

`node tools/scripts/check-generated.mjs` rebuilds every expected output in
memory (Angular projection plus independent artifacts) and compares
byte-for-byte with the files on disk. It reports missing, altered, or
obsolete files, never modifies versioned files, and passes only when
sources and artifacts are synchronized. Two consecutive builds with
unchanged inputs produce no differences.

Manifest responsibility: `solaris-icons.manifest.json` records integrity
references (`sha256`/`bytes`) for the other six independent files only;
it never self-hashes. Consumers use it as a versioned integrity
reference, while `check-generated.mjs` remains the single synchronization
gate by comparing all eleven outputs byte-for-byte.
