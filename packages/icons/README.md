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
  inferred from shipped SVG files (dedicated art only).

## Projection to the Angular bundle

`tools/icons/build-icons.mjs` compiles the collection once with
`icon-compiler.mjs` and projects it into Angular artifacts:

- Legacy-compatible subset (`SOLARIS_ICONS_METADATA`,
  `SOLARIS_GENERATED_ICONS`, solid/duotone maps): `categories`,
  `legacy.keywords` (+ name tokens), `aliases ?? []`, `legacy.class`,
  outline `viewBox`, computed effective availability (dedicated art only —
  no synthetic geometry is generated).
- Render records (`SOLARIS_ICON_RENDER_DATA` from
  `tools/icons/icon-render-projection.mjs`): per-variant `viewBox`,
  root presentation, ordered node tree with layer semantics, and
  dedicated-only availability. This is the renderer's data source; it
  carries no metadata, search, or review state.
- Dedicated variant markup is the verified source inner markup, reused
  byte-identically.
- New translations and descriptions stay authoring-only; they are not
  auto-included in the bundle. No trilingual metadata or independent
  artifact is bundled into Angular.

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
  record, runtime fallbacks, variant resolution provenance). Do not extend.

Three planes stay separate: persisted collection metadata (as stored),
normalized compiled representation (as projected), and availability (single
source). Dedicated files and runtime fallbacks are distinguished by
provenance, never conflated. Trilingual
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
metadata sources are capped at 64 KiB, the versioned review registry at
1 MiB, nesting at 32 levels, concept directories hold only `icon.json`
plus `outline`/`solid`/`duotone.svg`, and the collection root holds only
concept directories. Anything else fails closed with the offending
concept, variant, and file identified.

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

`pnpm icons:build` writes eight versioned independent artifacts to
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
  and per-file `sha256`/`bytes` integrity entries covering every other
  independent file.
- `solaris-icons.review.json`: derived review state per concept (`legacy |
unreviewed | reviewed | review-required`), approved variants, and
  per-variant artwork availability, art identity, and approval flag.
  Synthetic and absent variants carry no identity and are never approved.
  Review data never enters the Angular bundle.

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
references (`sha256`/`bytes`) for every other independent file; it never
self-hashes. Consumers use it as a versioned integrity reference, while
`check-generated.mjs` remains the single synchronization gate by comparing
all twelve outputs byte-for-byte.

## Contribution toolkit

Three read-mostly authoring commands under `tools/icons/`, sharing the
compiler, metadata validation, conformance diagnostics, and availability
derivation. No second parser, compiler, or validator exists.

```sh
pnpm icons:new rocket
pnpm icons:new rocket --from ./rocket.svg
pnpm icons:new rocket --variant solid
pnpm icons:new rocket --variant solid --from ./rocket-solid.svg
pnpm icons:new rocket --variant duotone --from ./rocket-duotone.svg
pnpm icons:check rocket --strict
pnpm icons:check rocket --strict --json
pnpm icons:inspect rocket
pnpm icons:inspect rocket --json
pnpm icons:review home
pnpm icons:review home --approve --identity <fingerprint>
pnpm icons:preview heart
pnpm icons:preview search --output <path>
pnpm icons:gate
pnpm icons:gate --base origin/develop --json
```

- `icons:new` creates concepts in `packages/icons/src/collection/`.
  Outline is the default initial variant. Empty scaffolds use the
  per-variant canonical root: Outline and Duotone start from the primary
  contour convention (`0 0 24 24`, `fill="none"`, `stroke="currentColor"`,
  `stroke-width="1.75"`, round caps/joins); Solid starts from a
  `currentColor` fill mass. Duotone Fill/Dim layers must still be authored
  explicitly (`data-layer`/`data-treatment`): no geometry, layers, or
  approval are invented. New concepts ship an incomplete `icon.json`
  scaffold (empty categories, descriptions, keywords, provenance) that
  intentionally fails validation: scaffolds cannot be integrated. Empty
  scaffolds stay recognizable as incomplete: `icons:check` reports
  artwork without geometry as a blocking scaffold finding even when
  metadata is valid. Adding a variant preserves metadata and existing
  files. Imported SVGs are validated with the shared compiler and written
  byte-identically (never normalized silently). Overwrites, invalid names,
  escapes from the collection directory, and disallowed structures are
  rejected; failures leave no partial concept behind. Synthetic variants
  are never generated. Authoring never regenerates artifacts.
- `icons:check` validates one concept in two modes. Integrity mode
  (default) compiles the concept (structure, allow-list, metadata,
  references) and rejects empty artwork scaffolds; conformance findings
  never appear here, so legacy diagnostics cannot be confused with
  integrity failures. Strict mode (`--strict`) adds the fixed
  new-contribution conformance checks and the Icon Design Standard §10.2
  human-review checklist. New contributions must clear every
  error-severity strict finding before integration, and every finding
  still requires a human decision: technical validation never means
  artistic approval. Shipped legacy artwork is grandfathered by compiler
  fidelity plus pipeline-output agreement; conformance findings on legacy
  concepts are informational. Exit `0` means no error-severity findings
  in the active mode; exit `1` means blocking errors; exit `2` means
  usage errors. The command modifies no files and regenerates no
  artifacts.
- `icons:inspect` prints a read-only summary (identifier, aliases,
  categories, per-locale metadata, dedicated/synthetic/absent
  availability, per-variant viewBox and root presentation, duotone
  semantics provenance, artwork provenance, derived review state with
  per-variant approval flags). Availability never lists runtime fallbacks
  as art. Exit `0` means the concept compiled; `1` means it exists but is
  invalid; `2` means usage errors.

Every command supports `--help` and documents its exit codes. `check`
(strict or not) and `inspect` support `--json` for AI agents, emitting
`concept`, `mode` (`"integrity"` | `"strict"`), `ok`, `exitCode`,
`requiresHumanDecision`, `counts`, and `findings` (integrity mode only
emits `compile` and `scaffold-empty-artwork` findings).
`--collection <dir>` is an advanced testing override (defaults to the
canonical collection). Flags that do not apply to a command
(`--from`/`--variant` outside `new`, `--json` in `new`, `--strict`
outside `check`) are rejected with exit `2`.

## Versioned artwork review

Artistic approval is recorded per dedicated variant in the versioned
registry `src/review/solaris-icons.review.json`, separate from authoring
metadata. The registry header pins the identity algorithm
(`solaris-art-identity/1`, see `tools/icons/icon-identity.mjs`), the
art standard and its reviewed revision, the baseline checkpoint, the
pilot evidence commit, and the 209-concept legacy baseline. Approval pins
the SHA-256 identity of the compiled variant art: viewBox, root
presentation, geometry, attributes, hierarchy, paint order, and layer
semantics. Descriptive metadata and formatting-only source differences
never affect identities. Unknown registry versions or algorithms are
rejected without migration. Registry reads are capped at 1 MiB;
oversized registries fail closed before parsing.

```sh
pnpm icons:review home
pnpm icons:review home --approve --identity <fingerprint>
pnpm icons:review home --approve --variant duotone --identity <fingerprint>
```

- The query is immutable and shows the derived state per concept
  (`legacy | unreviewed | reviewed | review-required`), approved
  variants, per-variant art identities with approval flags, and the
  fingerprint identifying the reviewed version.
- Approval records one concept (or one variant with `--variant`) after
  strict conformance without errors, the inspected fingerprint via
  `--identity`, and `--accept-warnings` when strict warnings exist.
  A fingerprint mismatch refuses: art changed after inspection cannot be
  approved by mistake. Synthetic variants are never approved. The CLI
  records a decision; it never authenticates the approver, and no batch
  approval is offered.
- States derive from identities, never from metadata: `reviewed`
  requires every dedicated variant to match its approval; additions,
  removals, and modifications yield `review-required` while untouched
  variants keep their approvals. Baseline concepts without approval are
  `legacy`; newer concepts without approval are `unreviewed`. Exit `0`
  is never human approval.
- `icons:check` and `icons:inspect` display the derived state (and
  approval flags) without changing their exit codes. The initial
  registry records the 18 Iconography Pilot concepts (42 approved SVGs,
  pilot `9935c655`, integrated by Checkpoint C `7a4d8b02`) as reviewed
  against a 209-concept legacy baseline.

## Interactive preview

`icons:preview` renders a self-contained offline page for one concept
from validated compiler output only: per-variant presentation, geometry,
hierarchy, compensations, and paint order are preserved; dedicated
and absent variants are labeled as such and fallbacks are
never presented as art. No drawing is reconstructed by hand.

```sh
pnpm icons:preview heart
pnpm icons:preview search --output <path>
```

The page compares all dedicated variants side by side at 12–64px (20px
included, per the normative validation sizes), with
light/dark/simulated-contrast themes, an optional optical grid (24-unit
construction grid plus the 20-unit optical-area inset) over the real
viewBox, primary color, secondary color and 0–100% opacity applied
exclusively to authored secondary regions (Fill vs Dim preserved;
legacy-unconfirmed artwork disables those controls), original
presentation restore, trilingual metadata, strict technical diagnostics,
and the derived review state with copyable `icons:review --approve`
commands carrying the exact inspected fingerprints. Customizing beyond
the original presentation is labeled experimental and never counts as
approved art; repeated instances carry namespaced identifiers so shared
references never cross between sizes. The page cannot approve, run
commands, or modify files; it is source-art inspection, not a validation
of the Angular component. To compare with a previous version, generate
a preview with `--collection` pointed at a pristine checkout and open
both pages side by side. No Git integration is built into this tool.

## Contribution gate

`pnpm icons:gate` compares compiled art identities and dedicated
availability between the worktree and a base reference (explicit
`--base <ref>` wins; otherwise the CI event base under `GITHUB_ACTIONS`
— pull-request base SHA, push `before` SHA — then `origin/develop`, then
`develop`; pass `--base <ref>` explicitly, as `check:push` does). New or
artistically modified concepts — including modified legacy concepts —
must clear strict conformance and hold a matching recorded approval;
removals are reported as blocking findings for an explicit Product Owner
decision and never pass silently. Descriptive-only and
formatting-equivalent changes pass on integrity alone, and the 209
unchanged legacy concepts stay grandfathered. The gate never modifies
files, never approves, and fails closed on missing references,
unreadable sources, or invalid registries. It runs in CI through
`check-icons-gate` (`--skip check-icons-gate` opts out locally only and
is ignored under `GITHUB_ACTIONS`; CI requires `fetch-depth: 0` so the
event base stays available).

Full flow: `icons:new` → `icons:check` (integrity, `--strict` for
conformance) → `icons:inspect` → `icons:preview` → `icons:review
--approve` → `icons:build` → `icons:gate`. Exit `0` anywhere is never
human approval: every merge stays subject to human PR review.
