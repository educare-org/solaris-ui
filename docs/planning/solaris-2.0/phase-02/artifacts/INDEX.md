# Phase 02 — Artifact Index (INDEX.md)

> Language: English (permanent planning artifact). Central locator for human evaluation. Binaries (fonts, kit PNGs, captures) are local-only and git-ignored; everything else is tracked text.

## Contract & state

- `../PHASE_SPEC.md` — verbatim phase contract (`phase-02/r1`).
- `../STATE.md` — execution state (packets, evidence, blockers, next action).
- `../DECISIONS.md` (parent dir) — `D-PHASE01-ACCEPT`, `D-BRAND-001`, `D-GEOM-001`, `D-WORD-001`, `D-PEND-001`, `D-SCOPE-003`, `D-KIT-001`, `D-TOOL-001`, `D-WORD-002`.

## Reference inputs (incorporated, externals untouched)

- `ORIGIN.md` — external source registry + copy manifest + hashes.
- `brand/` — Brand Asset Kit copy (30 files): `assets/` (approved symbol + favicon), `previews/` (raster checks, Inter-proxy lockups — layout ref only, motion study), `KIT-*.md`, `KIT-BRAND-GUIDELINES.pdf`, `outline_wordmark.py` (inspected, then RUN under B1 auth), `brand.json`.
- `study-fonts/` — official fonts (OFL-1.1): Geist Sans/Mono/Serif (`geist@1.9.2`) + IBM Plex Serif (IBM/plex); `NPM-PACKAGE.json` provenance. Binaries git-ignored, re-downloadable (`03-font-licensing.md` §2).
- `wordmark/` — definitive Geist wordmark + H/V lockups (9 path-only SVGs, tracked).

## Studies & captures (reproducible)

- `studies/index.html` — consolidated presentation page (open locally, no server/framework). Screenshot: `captures/index.1440.png`.
- `studies/00-brand-review.html` + `00b-wordmark-closeup.html` → `captures/00-*.png` (§14.1).
- `studies/01-typography.html` → `captures/01-typography.1440.png` (§11).
- `studies/02-docs.html` → `captures/02-docs.1440-{light,dark}.png` (§14.2).
- `studies/03-dashboard.html` → `captures/03-dashboard.1440-{light,dark}.png`, `03-dashboard.390-light.png` (§14.3).
- `studies/04-forms.html` → `captures/04-forms.1440-light.png` (§14.4).
- `studies/05-board.html` → `captures/05-board.1440-{light,dark}.png` (§14.5).
- Repro: `npx playwright screenshot --viewport-size='1440,H' [--full-page] <study> captures/<name>`; dark variants via `file://…?theme=dark` URL.

## Artifacts 01–16

1. `01-phase01-closure.md` — §3 acceptance evidence.
2. `02-geometry-validation.md` — R1 numeric validation + SVG hygiene PASS.
3. `03-font-licensing.md` — font sources/licenses + B1 toolchain record.
4. `04-production-brand-inventory.md` — prod brand surface (nothing replaced).
5. `05-brand-strategy.md` — visual strategy (§8).
6. `06-color-contrast-candidates.md` — Carbon candidates + representative contrast.
7. `07-wordmark-final.md` — definitive wordmark/lockups + optical verdict.
8. `08-typography.md` — real-font studies (tnum verified, serif A/B).
9. `09-contrast-matrix.md` — real-token matrix incl. HC/HC-dark + disabled.
10. `10-visual-language.md` — exploratory directives (§12).
11. `11-references.md` — principle-level reference analysis (§13).
12. `12-studies.md` — study catalog + repro + baseline comparison.
13. `13-design-review.md` — independent visual verdicts (all APPROVE-with-notes).
14. `14-guidelines.md` — consolidated guidelines + status ledger.
15. `15-phase03-prep.md` — structured Phase-03 handoff.
16. `16-acceptance.md` — 5 grouped human-decision sets (G1–G5).

## Human gate

`16-acceptance.md` G1–G5 await maintainer decision. No Phase 03 auto-start, no commits. Start here: `studies/index.html`, then `13-design-review.md`, then `16-acceptance.md`.
