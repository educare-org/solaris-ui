---
'@educarehq/solaris-ui': patch
---

Migrate icon sources and metadata to the `packages/icons` collection domain (per-concept `outline.svg`/`solid.svg`/`duotone.svg` plus trilingual `icon.json` with a temporary legacy compatibility block). The compiler consumes the new layout and projects the identical legacy metadata into the generated artifacts; no public API, registry, renderer, or behavior changes.
