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

`tools/icons/build-icons.mjs` validates this schema and projects only the
legacy-compatible subset into the four generated artifacts
(`SOLARIS_ICONS_METADATA`, `SOLARIS_GENERATED_ICONS`, solid/duotone maps):

- `categories`, `legacy.keywords` (+ name tokens), `aliases ?? []`,
  `legacy.class`, `legacy.viewBox`, computed variant availability.
- New translations and descriptions stay authoring-only; they are not
  auto-included in the bundle. The public contract is unchanged.

`pnpm icons:build` regenerates deterministically (legacy filename ordering
preserved); `node tools/scripts/check-generated.mjs` gates synchronization.
