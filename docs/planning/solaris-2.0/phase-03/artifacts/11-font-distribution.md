# 11 — Font Distribution (review task §2, superseded; Phase 03 typography task §2)

> Language: English. Working-tree implementation, uncommitted, for human review.
> Status 2026-12-01: the showcase-local wiring described in §1 was a VALIDATION
> step only. It is SUPERSEDED by the library distribution in §2 (implemented);
> the showcase-local files were deleted after validation (§2.6).

## 1. Validation step (deleted after use — do not reintroduce)

- 7 static WOFF2 + OFL vendored under `apps/showcase/public/`, declared in
  `apps/showcase/src/geist-fonts.scss`, wired via `project.json` styles.
- Proved programmatic loading (`document.fonts.check` 10/10 routes, 6 selective
  requests) before the library mechanism existed. Served its purpose; removed.

## 2. Implemented library distribution (`D-FONT-DIST`, APPROVED)

- Payload: `packages/angular/src/styles/fonts/geist/` —
  `Geist-Variable.woff2` (69,488 B, wght 100–900),
  `GeistMono-Variable.woff2` (71,212 B, wght 100–900),
  `GeistSerif-Regular.woff2` static (46,904 B), `OFL-1.1.txt` verbatim (4,368 B),
  `geist-fonts.css` (1,436 B, single source of truth for the 7 faces).
  Total fonts: 187,604 bytes. All hashes match official `geist@1.9.2`.
- `ng-package.json`: assets entry `{input: 'src/styles/fonts', glob: '**/*',
output: 'styles/fonts'}` — the only packaging change (strictly necessary).
  `package.json` `files` already covers `styles/`; no new npm dependency.
- Consumer wiring (standard, fontsource pattern): styles-array entry
  `@educarehq/solaris-ui/styles/fonts/geist/geist-fonts.css`. Relative
  `./Geist-*.woff2` URLs → bundler copies to `media/` with hashed names,
  relative output URLs → **subdirectory-safe**. No CDN, no JS, no base64.
- Default stacks (unchanged, phase-03): Geist-first with existing fallbacks.
  Disable = omit the entry. Substitute = override `--solaris-font-family-*`.
  Serif = declared but never fetched unless used. No schematic change
  (considered; rejected to avoid behavior/test churn — one static line, same as
  every fontsource entry; recorded).

## 3. Static vs variable (measured, `geist@1.9.2`, fontTools 4.69.1)

| Family | Statics (bytes / files)       | Variable (bytes / files)                       | Verdict                                                                 |
| ------ | ----------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------- |
| Sans   | 400/500/600/700 = 183,772 / 4 | 69,488 / 1, wght 100–900                       | **VF** (−62%, full range incl. 300/800 tokens, 1 request)               |
| Mono   | 400/500 = 101,988 / 2         | 71,212 / 1, wght 100–900                       | **VF** (−30%, inherent tabular figures, 1 request)                      |
| Serif  | Regular 46,904 / 1            | VF 49,036 / 1 (no wght axis — ELSH shape only) | **static** (−2 KB, no undocumented axis; editorial use is Regular-only) |

- Glyph coverage (cmap probe): Sans-VF and Mono-VF zero missing across
  pt-BR/en-US/es-419 letters, digits, punctuation; Serif (both builds) lacks
  only U+00B1 (±, foundry gap, falls back — recorded limitation).
- OpenType: Sans-VF carries `tnum` (tabular numerals verified in-file);
  Mono needs none (monospaced by construction); Serif-VF carries `tnum`.
- No dual distribution: exactly one file per family ships.

## 4. Measurements (built artifacts)

- WOFF2 sizes: see §2 (69,488 / 71,212 / 46,904).
- Distributed package: tarball `educarehq-solaris-ui-2.2.0.tgz`, 78 files,
  **1,803,186 bytes** (fonts ≈ 190 kB of it; full listing in §6 of the final report).
- Compressed transfer: Brotli/Gzip sizes measured on the consumer build (§6).
- JS impact: **zero** (assets never enter the FESM bundle).
- CSS impact: 3 `@font-face` blocks (~1.4 kB minified) in the consumer CSS.
- Transfer/requests: exactly the used faces (showcase proof: 2 WOFF2 — Sans VF
  - Mono VF; Serif never requested). Consumer probe re-measures (§6).
- `size-limit`: unchanged policy and budget (420 kB FESM-only methodology);
  fonts cannot move it by construction; result re-verified in §8.

## 5. Request log (showcase, library mechanism)

- `document.fonts.check` true for Sans 400/500/600/700 + Mono 400/500 on
  **10/10 routes** (`review-results.json`, `fontsSummary` 10/10 each, incl.
  weight 700 — real variable rendering, not synthesis).
- Requests per full matrix: exactly **2 WOFF2** (Sans VF + Mono VF, hashed
  `media/` URLs); Serif never fetched (no page uses it). Isolated home-route
  run confirms Serif rigorously absent when unused. Selective loading
  preserved and improved vs the 6-file static wiring.
- Consumer probe (built tarball, `/shop/` subpath): same programmatic proof +
  zero 404s + zero external requests (final report §6, `review-consumer.json`).
- Design Reviewer verdict (consumer renders inspected:
  `review-consumer-home/serif/custom.1440-light.png`): real Solaris buttons
  (neutral Engraved + primary) in Geist Sans 700 with tabular numerals,
  technical sample in Geist Mono incl. ãõç, editorial page fully in Geist
  Serif with pt-BR/es-419 accents, custom page in consumer Georgia stack —
  all from the built package under `/shop/`. Verdict:
  **APPROVE-with-notes** (probe app is intentionally unstyled scaffolding;
  aesthetic sign-off stays with the maintainer).

## 6. Library-packaging proposal — RESOLVED

- The Phase-03 `05-typography.md` proposal (opt-in partial + assets config) is
  superseded: distribution is implemented as described in §2 (default stacks +
  styles-array entry), which the failed `@use`-partial experiment proved is the
  only bundler-correct shape (entry-relative URL resolution).
