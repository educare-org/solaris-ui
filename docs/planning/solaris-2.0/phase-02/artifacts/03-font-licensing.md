# 03 — Font Sourcing & Licensing (Geist)

> Language: English (permanent planning artifact).
> Contract ref: `phase-02/PHASE_SPEC.md` §§9.2, 11.3. No production font dependency is introduced by this artifact.

## 1. Official source (verified 2026-12-01)

- Upstream repository: `https://github.com/vercel/geist-font` — Geist Sans + Geist Mono (with Basement Studio) + Geist Serif (Evil Rabbit, with Andrés Briganti and Mark Davis) + Geist Pixel confirmed present. This answers the Master Plan §3 serif question PARTIALLY: a Geist Serif family EXISTS upstream (variants Regular/Square/Triangle/Heart + variable with `ELSH` axis); it is NOT on Google Fonts yet — install via releases page or npm. Family selection itself remains a maintainer decision (D-PEND-001).
- License: **SIL Open Font License 1.1** (repo `LICENSE.txt`/`OFL.txt`; GitHub reports OFL-1.1; kit `BRAND_GUIDELINES.md` §Limitations corroborates). OFL permits study, prototyping, redistribution with license preserved, and outlined-vector derivation. No redistribution restriction blocks the planned wordmark outlining.
- Distribution used: npm package **`geist@1.9.2`** (`https://registry.npmjs.org/geist/-/geist-1.9.2.tgz`) — the documented official install channel (`npm i geist`). GitHub Releases API returns `404 Not Found` (no published releases; npm + Google Fonts are the channels) — documented, not a blocker.
- Google Fonts alternative (not used): Geist + Geist Mono + Geist Pixel are listed there; Geist Serif is not. npm was preferred for exact version traceability.

## 2. Study subset (`artifacts/study-fonts/`, git-ignored binaries)

| File                                                 | Bytes           | Purpose                                                                       |
| ---------------------------------------------------- | --------------- | ----------------------------------------------------------------------------- |
| `Geist-Medium.ttf`                                   | 127,660         | Weight-500 static TTF for `outline_wordmark.py` once B1 tooling is authorized |
| `Geist-Medium.woff2`                                 | 46,444          | Real-Medium render in HTML/CSS explorations (§11, §14)                        |
| `Geist-Regular.woff2`                                | 45,188          | Body-text comparison weight                                                   |
| `GeistMono-Regular.woff2` / `GeistMono-Medium.woff2` | 50,476 / 51,512 | Code/table/numeral studies                                                    |
| `GeistSerif-Regular.woff2`                           | 46,904          | Serif-candidate evaluation (Master Plan §3)                                   |
| `NPM-PACKAGE.json`                                   | —               | Provenance (`geist@1.9.2` package manifest copy)                              |

Re-download procedure: `npm view geist version` → `curl.exe <dist.tarball>` → extract the six files above. No checkout/commit of binaries is expected (git-ignored by extension under `phase-02/artifacts/`).

## 3. Environment status (measured 2026-12-01)

- Windows Fonts: no Geist/Inter present (`Get-ChildItem C:\Windows\Fonts` — no match).
- `python -c "import fontTools"` → `ModuleNotFoundError`: **no fontTools in the environment**.
- `outline_wordmark.py` inspected (43 lines): uses glyph metrics + explicit −2-unit tracking at 58-unit scale (NOT OpenType shaping); outputs wordmark + horizontal/vertical lockups in `currentColor`/light/dark. Correct approach, but its kerning must be verified visually after running.

## 4. Conversion verdict: BLOCKED (B1) — authorization requested

Per contract §9.2, installing a new tool requires specific authorization. **Request to the maintainer:** authorize installing `fonttools` (pip, local scope) — or designate an already-installed equivalent vector-outlining workflow — so `outline_wordmark.py` can be run against `study-fonts/Geist-Medium.ttf`. Until then:

- NO final wordmark is produced (contract §9.2 BLOCKED path).
- Inter-proxy SVGs are used for LAYOUT studies only and are labeled non-final everywhere (contract §9.2: never silently substitute).
- No PNG→SVG tracing and no embedded-raster substitutes will be used, with or without tooling.

## 5. Pending license records (for the final-asset gate)

Version/revision of the Geist build inside `geist@1.9.2`, full OFL text copy alongside any redistributed final asset, and the serif-family decision stay PROPOSED until the §20 human-acceptance round.

## Resumo (pt-BR)

Geist Sans/Mono/Serif oficial localizada e licenciada (OFL-1.1, `geist@1.9.2`). Subconjunto de estudo extraído com proveniência. Conversão vetorial BLOQUEADA por falta de `fontTools` — autorização específica solicitada (B1). Nenhuma fonte provisória será usada como ativo final.
