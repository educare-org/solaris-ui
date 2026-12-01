# 12 — Visual Explorations Catalog (§14.1–§14.7)

> Language: English (permanent planning artifact).
> All studies: isolated static HTML+CSS+SVG under `studies/`, no frameworks, no JS except a `?theme=` switch (prototype chrome only). Real Geist fonts, Balanced R1 symbol, Carbon direction. No production code, tokens, or components touched.

## Catalog (recommended option each; no redundant alternates)

| #    | Study                       | File                                                           | Captures                                                             | Viewport/theme                                         |
| ---- | --------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------ |
| 14.1 | Brand presentation          | `studies/00-brand-review.html` (+ `00b-wordmark-closeup.html`) | `captures/00-brand-review.1440.png`, `00b-wordmark-closeup.1440.png` | 1440, light+dark+accent sections                       |
| 14.2 | Institutional documentation | `studies/02-docs.html`                                         | `02-docs.1440-light.png`, `02-docs.1440-dark.png`                    | 1440, light + dark                                     |
| 14.3 | Workspace & dashboard       | `studies/03-dashboard.html`                                    | `03-dashboard.1440-light.png`, `.1440-dark.png`, `.390-light.png`    | 1440 + 390 mobile, light + dark                        |
| 14.4 | Forms & settings            | `studies/04-forms.html`                                        | `04-forms.1440-light.png`                                            | 1440 light (focus/disabled/invalid visible statically) |
| 14.5 | Design foundations board    | `studies/05-board.html`                                        | `05-board.1440-light.png`, `.1440-dark.png`                          | 1440, light + dark                                     |
| aux  | Typography (§11)            | `studies/01-typography.html`                                   | `01-typography.1440.png`                                             | 1440 light + dark section                              |

Repro: `npx playwright screenshot --viewport-size='1440,H' [--full-page] <file> captures/<name>` (dark via `file://…?theme=dark`; see `INDEX.md`). Data: fixed pt-BR ed-tech scenario, reproducible.

## Baseline comparison (phase-01 `09-visual-baseline-index.md`, `10-classification-matrix.md`)

- **Preserved**: quiet card/preview hierarchy and density-comparison technique (studies reuse one example across states); invalid-state red language (forms study mirrors it); semantic tint+label feedback (dashboard tags carry text); reduced-motion documentation pattern (board states it; motion itself stays Phase 04); Select/Segmented transition machines and line-chart behavior untouched (no functional change anywhere).
- **Improved**: real identity replaces the generic primary-color tile (docs header now carries the orbital mark); tabular numerals specified for data (was ad-hoc); focus treatment made explicit and theme-paired (was correct but undocumented in captures); semantic on-solid failures quantified (success-light, danger-dark) instead of anecdotal.
- **Honest gaps carried forward**: dialog/overlay surface still uncaptured (phase-01 BLOCKED item P0-1 remains open — overlay study belongs to Phase 06 pilots, noted in `15-phase03-prep.md` handoff); Select/Segmented animations not re-proven in motion (Phase 04 lab owns it); mobile beyond one dashboard capture (Phase 06/08 interactive checks).

## Evidence quality note

Each capture reviewed pixel-visible by the agent acting as Design Reviewer (`13-design-review.md`); no markup-only judgments. No full theme×locale×density matrix — proportional per contract §14.7 (risk-relevant slices only). Placeholders were never approved as final.

## Resumo (pt-BR)

Cinco estudos + tipografia, 11 capturas, tudo reproduzível. Comparação honesta com baseline: preservado o que era bom, quantificado o que era anedótico, lacunas (dialog overlay, motion) explicitamente herdadas pelas fases próprias.
