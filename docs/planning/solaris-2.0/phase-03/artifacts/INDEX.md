# Phase 03 — Artifact Index (INDEX.md)

> Language: English (permanent planning artifact).

## Contract & state

- `../PHASE_SPEC.md` — verbatim contract (`phase-03/r1`).
- `../STATE.md` — execution state.
- `../DECISIONS.md` (parent) — `D-PHASE02-ACCEPT`, `D-VISUAL-030…040`, plus `D-FOUND-*` for Phase-03 implementation.

## Artifacts

1. `01-token-map.md` — token architecture deltas and impact map (03A).
2. `02-palette.md` — implemented Carbon palette, neutral-default posture (03B).
3. `03-contrast-matrix.md` — updated contrast matrix with 3 fixes verified (03B/§12).
4. `04-themes.md` — theme consolidation (03C).
5. `05-typography.md` — Geist integration, licensing, distribution (03D).
6. `06-geometry.md` — radius/border/elevation/surface foundations (03E).
7. `07-customization.md` — consumer customization strategy + 6 demos (03G).
8. `08-compatibility.md` — public compatibility record (03A/§13).
9. `09-simplification.md` — simplification opportunities applied/deferred (03A).
10. `10-validation.md` — foundation validation, before/after, board, reviews, gates (03H/§18).

## Evidence locations

- Production diff: `packages/angular/src/styles/token/color/_light.scss`, `_dark.scss`, `token/radius/_radius.scss`, `token/typography/_font-family.scss`, `styles/_button-variants.scss`.
- Captures/board: see `10-validation.md` (Playwright captures, local-only per `.gitignore` if large; indexed here).
