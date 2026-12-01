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
11. `11-font-distribution.md` — review-task §2: official-font wiring, measurements, selective-loading proof, library-packaging proposal.
12. `12-component-geometry-validation.md` — review tasks §3–§4: real-component + geometry + Engraved evidence, `data-radius` gap proposal.
13. `13-accessibility-evidence.md` — review task §5: executed checks only (NOT RUN/BLOCKED where applicable).
14. `14-brand-integration.md` — approved brand exception: inventory, favicon + header changes, validation, preservation record.
15. `15-favicon-composition.md` — favicon recomposition only: 78%/11%/r15% math, uniform reframe, renders 16/32/48 light/dark, cache plan.

- `review-results.json`, `review-results-2.json` — machine output of the live validation runs (tracked).
- `review-*.png` — real-component captures, light/dark/HC/forced-colors/zoom/reflow/focus (local-only, git-ignored, reproducible by re-running the scripts against `pnpm nx serve-static showcase`).

## Evidence locations

- Production diff: `packages/angular/src/styles/token/color/_light.scss`, `_dark.scss`, `token/radius/_radius.scss`, `token/typography/_font-family.scss`, `styles/_button-variants.scss`.
- Captures/board: see `10-validation.md` (Playwright captures, local-only per `.gitignore` if large; indexed here).
