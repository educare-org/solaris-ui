# 07 — Definitive Wordmark in Real Geist Sans (B1 resolved)

> Language: English (permanent planning artifact).
> Contract ref: `phase-02/PHASE_SPEC.md` §§9.2–9.5. Human aesthetic approval still required (§20); nothing here is self-approved.

## 1. Toolchain (authorized, isolated, reproducible)

- Authorization: continuation task §1 (B1). Recorded in `../DECISIONS.md` as `D-TOOL-001`.
- Isolated venv: `$env:TEMP\geist-outline-venv` (outside the repo, nothing committed).
- Install (official PyPI only): `python -m venv $venv` → `$venv/Scripts/python -m pip install --upgrade pip fonttools brotli` → **fonttools 4.69.1**, brotli 1.2.1, pip 26.3.
- Generator: kit `outline_wordmark.py` re-inspected before running (workspace copy byte-identical to external; glyph-metrics + explicit tracking, no OpenType shaping — kerning verified visually below).
- No change to `package.json`, `pnpm-lock.yaml`, or any Solaris runtime dependency. No other tool installed.
- Run: `python artifacts/brand/outline_wordmark.py artifacts/study-fonts/Geist-Medium.ttf $out` → 9 SVGs (wordmark + horizontal/vertical lockups × `currentColor`/on-light/on-dark).

## 2. Input verification

- `study-fonts/Geist-Medium.ttf`: static (no `fvar` — variable instantiation correctly skipped), `OS/2.usWeightClass = 500`, UPM 1000, full `solaris` cmap coverage, name-table `Geist Medium / Regular / Version 1.900` (consistent with `geist@1.9.2`).
- Effective weight is truly 500 Medium — no variable-instantiation risk.

## 3. Output verification (measured)

- 9 files in `artifacts/wordmark/` (~6.1–6.5 KB each). Paths only — no `<text>`, no external fonts, no raster, no scripts, no external refs (grep PASS; only `xmlns` http URI).
- `role="img"` + `<title>Solaris</title>` + `aria-label="Solaris"` preserved by the generator.
- Symbol paths inside lockups are the approved R1 arcs (same closed-form math as `02-geometry-validation.md`); R1 geometry untouched.
- wordmark viewBox `0 0 174.3500 50.1660`; lockup-H `0 0 264.6904 90.0000` (symbol ×0.75 + 18px gap + text); lockup-V `0 0 180.6904 165.6045`.
- Geist wordmark is ~1% wider than the Inter proxy (174.35 vs 172.69 units) with tighter, more technical rhythm — visibly distinct, confirming no silent substitution either way.

## 4. Optical verdict (from real renders `captures/00-brand-review.1440.png`, `00b-wordmark-closeup.1440.png`)

- **Symbol**: legible at 16px on light/dark/accent; core preserved; orbital separation holds; crisp at 128px. Recommended minimum: **16px** (isolated symbol).
- **Wordmark**: even s-o-l-a-r-i-s rhythm at 2× close-up; `l→a`, `a→r`, `r→i` joins clean; no collisions; tracking −0.034em reads tight-but-legible down to **h=16px** on both themes. Recommended minimum: **16px height**.
- **Lockups**: horizontal and vertical both balanced (symbol↔text weight, optical gap, baseline alignment). At w=100px the symbol is ~24px and still recognizable. Recommended minimum: **horizontal ≥100px wide**; vertical per equivalent symbol floor.
- **Clear space**: 10 grid units beyond visible ink (kit candidate) renders generously without waste — recommended as provisional standard.
- **Favicon**: kit `favicon.svg` (dark tile, cropped viewBox) + 32px PNG render crisply; given the dangling `favicon.ico` reference found in `04-production-brand-inventory.md`, this is a concrete improvement candidate (swap still requires implementation-phase approval).
- **Recommendation**: wordmark + both lockups are proposed as **FINAL candidates for §20 human acceptance** (single recommended option each; no redundant alternates). `D-WORD-002` (PROPOSED).

## 5. Files for human review

`artifacts/wordmark/*.svg` · `captures/00-brand-review.1440.png` (scales, themes, lockups, clear space, favicon, applications) · `captures/00b-wordmark-closeup.1440.png` (legibility floor + kerning close-up).

## Resumo (pt-BR)

B1 resolvido: FontTools 4.69.1 em venv isolado, Geist Medium 500 confirmada, 9 SVGs finais gerados e validados (sem text/font/raster). Renders reais avaliados: símbolo legível a 16px, wordmark a h=16px, lockups equilibrados. Mínimos e clear space recomendados para aprovação. Decisão estética final permanece humana.
