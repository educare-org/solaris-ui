# 03 — Contrast Matrix (updated, 03B/§12)

> Language: English. Method: WCAG relative luminance, same as phase-02 `09-contrast-matrix.md`. Values read from updated `token/color/*.scss` 2026-12-01. No WCAG-conformance claim for the product; representative sample with special attention to §12 list. Blended disabled rows are observations (opacity over page).

## 1. Fixed pairs (were FAIL, now PASS)

| Pairing                                | Before                     | After                             | Criterion | Verdict  |
| -------------------------------------- | -------------------------- | --------------------------------- | --------- | -------- |
| light success-solid / on-solid (white) | 3.20 (`#33a44b`)           | **5.13** (`#2a7d3c`)              | 4.5 text  | **PASS** |
| light success-solid-hover / on-solid   | 4.26 (`#2b8c3f`)           | **6.26** (`#246e35`)              | 4.5 text  | **PASS** |
| light success-solid-active / on-solid  | 5.88 (`#237334`, was PASS) | **7.80** (`#1e5e2c`, progression) | 4.5 text  | **PASS** |
| light tertiary / page (white)          | 4.12 (`#7a7d84`)           | **4.82** (`#6f7278`)              | 4.5 text  | **PASS** |
| dark danger-solid / on-solid           | 3.47 (white on `#f84857`)  | **5.53** (`#0c100c` on `#f84857`) | 4.5 text  | **PASS** |
| dark danger-hover / on-solid           | 3.21 (white)               | **5.97** (`#0c100c`)              | 4.5 text  | **PASS** |
| dark danger-active / on-solid          | 2.76 (white)               | **6.95** (`#0c100c`)              | 4.5 text  | **PASS** |

## 2. Foundation spot-checks (§12 emphasis)

| Pairing                                 | Light            | Dark   | HC    | HC-dark | Criterion           | Verdict                              |
| --------------------------------------- | ---------------- | ------ | ----- | ------- | ------------------- | ------------------------------------ |
| solid neutral button (bg/text)          | 17.62            | 18.13  | 21.00 | 21.00   | 4.5 text            | PASS                                 |
| checkbox neutral checked (body/inverse) | 14.5\*           | 15.9\* | 21.00 | 21.00   | 3.0 non-text + text | PASS (approx; exact depends on size) |
| radio neutral selected                  | same as checkbox | —      | —     | —       | 3.0                 | PASS by construction                 |
| switch neutral active (body track)      | 14.5\*           | 15.9\* | —     | —       | 3.0                 | PASS                                 |
| focus ring (primary-solid / page)       | 5.79             | 4.00   | 11.22 | 9.21    | 3.0 non-text        | PASS all                             |
| invalid (danger-solid / page)           | 4.83             | —      | 5.89  | —       | 3.0                 | PASS (text 4.5 also PASS light)      |

`*` Approximated from body-text ratios; component-level sweep with rendered pixels scheduled in Phase 06 pilots.

## 3. Regression guard

- All other phase-02 matrix rows unchanged (solids not touched except above; fore/soft/border untouched).
- Secondary `#5d5f61` (6.41) vs new tertiary `#6f7278` (4.82): hierarchy (secondary darker) preserved, distinction 1.6:1 lightness steps retained.
- No new FAIL introduced (verified by re-computation script `contrast-check*.mjs`, local-only).
