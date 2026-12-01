# 09 — Contrast Matrix: Real Tokens incl. High Contrast & Disabled

> Language: English (permanent planning artifact).
> Contract ref: `phase-02/PHASE_SPEC.md` §10.3 + backlog P0-2. Values read from `packages/angular/src/styles/token/color/_{light,dark,high-contrast}.scss`; ratios computed (WCAG relative luminance) 2026-12-01. No token changed. No WCAG-conformance claim for the product — this is a representative sample.

## 1. Mechanism notes (read from source)

- Disabled = `opacity: var(--solaris-opacity-50)` (`0.5`) on button/input/textarea/icon-button (`token/opacity/_opacity.scss:7`) — no separate disabled palette. Disabled rows below use 50%-blended effective colors over the control/page background (approximation for flat text-on-page; real overlays vary).
- Focus ring = `var(--solaris-primary-solid)` (2px, 3px in HC — `token/focus/_focus.scss`). Focus row = solid-on-page vs 3.0 non-text criterion.
- Disabled controls are NOT subject to active-control contrast requirements; their rows are readability observations.

## 2. Matrix (ratio vs criterion)

| Pairing                       | Light    | Dark     | HC    | HC-dark | Criterion     | Verdict                                                                            |
| ----------------------------- | -------- | -------- | ----- | ------- | ------------- | ---------------------------------------------------------------------------------- |
| on-solid · primary            | 5.79     | 4.53     | 11.22 | 9.21    | 4.5 text      | PASS all                                                                           |
| on-solid · warning            | 11.53    | 10.50    | 4.94  | 14.88   | 4.5 text      | PASS all                                                                           |
| on-solid · danger             | 4.83     | **3.47** | 5.89  | 6.42    | 4.5 text      | **FAIL dark** (white on `#f84857`)                                                 |
| on-solid · success            | **3.20** | 7.77     | 7.24  | 12.05   | 4.5 text      | **FAIL light** (white on `#33a44b`)                                                |
| fore/soft · primary           | 8.08     | 7.83     | 10.84 | 14.16   | 4.5 text      | PASS all                                                                           |
| fore/soft · warning           | 4.83     | 6.18     | 7.87  | 12.50   | 4.5 text      | PASS all                                                                           |
| fore/soft · danger            | 5.71     | 4.89     | 7.52  | 13.00   | 4.5 text      | PASS all                                                                           |
| fore/soft · success           | 5.99     | 4.33     | 8.83  | 13.41   | 4.5 text      | PASS all (dark 4.33 marginal)                                                      |
| body / page                   | 15.11    | 18.13    | 21.00 | 21.00   | 4.5 text      | PASS all                                                                           |
| secondary / page              | 6.41     | 9.02     | 15.91 | 17.14   | 4.5 text      | PASS all                                                                           |
| tertiary / page               | **4.12** | 5.01     | 9.74  | 13.48   | 4.5 text      | **FAIL light** (`#7a7d84` on white) — restrict tertiary to non-essential/meta text |
| focus solid / page            | 5.79     | 4.00     | 11.22 | 9.21    | 3.0 non-text  | PASS all                                                                           |
| disabled body 50% / page      | 3.10     | 4.99     | 3.95  | 5.32    | (observation) | Light/HC below 4.5 — acceptable for disabled, keep labels concise                  |
| disabled on-solid primary 50% | 2.66     | 2.29     | 3.28  | 3.23    | (observation) | Expected; disabled + icon/text redundancy preserved elsewhere                      |

## 3. Reading for Phase 03 (§18 input)

1. Fix candidates: light success-on-solid (3.20), dark danger-on-solid (3.47) — darken/lighten solid or switch on-solid ink; light tertiary restricted to decorative use.
2. Primary/warning on-solid and all fore/soft pairs are healthy — the "known failures" note in the Master Plan is confirmed for success/danger rather than primary/warning; still recommend a component-level sweep (soft-hover/active, borders as boundaries) before freezing tokens.
3. HC/HC-dark themes are exemplary (all ≥ 4.94) — keep as the reference in the Phase-03 theme matrix.
4. Disabled opacity-50 is honest but thin on light (3.10); consider preserving icon + text redundancy (already the pattern) rather than a new palette.

## Resumo (pt-BR)

Matriz com tokens reais nos 4 temas: 3 achados para a fase 03 (success claro 3.20, danger escuro 3.47, tertiary claro 4.12). Foco passa em todos; HC exemplar; disabled documentado como observação. Sem alegação de conformidade total.
