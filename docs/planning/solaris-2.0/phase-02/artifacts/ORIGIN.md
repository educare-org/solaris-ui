# Phase 02 — External Origin Registry (ORIGIN.md)

> Language: English (permanent planning artifact).
> The external originals listed below are READ-ONLY. Never modify them. This file records provenance for every copy held in `artifacts/`.

## 1. Master Plan (canonical)

- External path: `F:/Desenvolvimento/Framework/projects/.documents/solaris-new/SOLARIS_MASTER_PLAN.md`
- Status: read in full 2026-12-01 (177 lines). Local `docs/planning/solaris-2.0/MASTER_PLAN.md` remains a pointer only (D-PLAN-001).
- Experimental values in Master Plan §3–§6 are exploration candidates, never production contracts.

## 2. Brand Asset Kit

- External directory: `F:/Desenvolvimento/Framework/projects/.documents/solaris-new/brand/`
- Kit revision: `solaris-brand-r1` (subdirectory `solaris-brand-r1/`).
- Copied 2026-12-01 to `artifacts/brand/` (30 files). Externals unmodified.

### 2.1. Copy manifest (relative to `artifacts/brand/`)

| External source                                                    | Workspace copy                                | Notes                                                                                                       |
| ------------------------------------------------------------------ | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `solaris-brand-r1/brand.json`                                      | `brand/brand.json`                            | Structured metadata; wordmark status: direction approved, final outlines pending                            |
| `solaris-brand-r1/README.md`                                       | `brand/KIT-README.md`                         | Renamed to avoid collision with repo READMEs                                                                |
| `solaris-brand-r1/INTEGRATION.md`                                  | `brand/KIT-INTEGRATION.md`                    | OpenCode handoff; §3–§6 followed in this phase                                                              |
| `solaris-brand-r1/guidelines/BRAND_GUIDELINES.md`                  | `brand/KIT-BRAND-GUIDELINES.md`               | Source for §17 consolidation                                                                                |
| `solaris-brand-r1/guidelines/BRAND_GUIDELINES.pdf`                 | `brand/KIT-BRAND-GUIDELINES.pdf`              | 75,910 bytes; binary kept for human review                                                                  |
| `solaris-brand-r1/assets/symbol.svg`                               | `brand/assets/symbol.svg`                     | Approved symbol, `currentColor`; SHA256 `4627A4E3…1C1E9` matches external                                   |
| `solaris-brand-r1/assets/symbol-on-light.svg`                      | `brand/assets/symbol-on-light.svg`            | `#171717` explicit                                                                                          |
| `solaris-brand-r1/assets/symbol-on-dark.svg`                       | `brand/assets/symbol-on-dark.svg`             | `#F5F5F5` explicit                                                                                          |
| `solaris-brand-r1/assets/favicon.svg`                              | `brand/assets/favicon.svg`                    | Cropped viewBox `12 12 96 96`, dark tile `#0A0A0A`, radius 18                                               |
| `solaris-brand-r1/assets/favicon-32.png`                           | `brand/assets/favicon-32.png`                 | Raster reference (git-ignored via previews rule? No — kept; small, 1,401 bytes)                             |
| `solaris-brand-r1/assets/favicon.ico`                              | `brand/assets/favicon.ico`                    | 2,170 bytes                                                                                                 |
| `solaris-brand-r1/previews/symbol-*.png` (7 files)                 | `brand/previews/symbol-*.png`                 | Raster size checks (git-ignored, reproducible from SVG)                                                     |
| `solaris-brand-r1/previews/symbol-motion-study.svg`                | `brand/previews/symbol-motion-study.svg`      | Exploratory; timing belongs to Phase 04                                                                     |
| `solaris-brand-r1/previews/wordmark-b-inter-proxy/*.svg` (9 files) | `brand/previews/wordmark-b-inter-proxy/*.svg` | Inter Medium proxies — layout reference ONLY, never final assets                                            |
| `solaris-brand-r1/tools/outline_wordmark.py`                       | `brand/outline_wordmark.py`                   | Inspected, then RUN under B1 auth (`D-TOOL-001`) with `study-fonts/Geist-Medium.ttf` → `wordmark/` (9 SVGs) |

### 2.2. Intentionally NOT copied

- `solaris-brand-r1.zip` — duplicates the directory; no new content.
- Root `brand/symbol.svg` — byte-identical to `solaris-brand-r1/assets/symbol.svg` (verified by read; same paths/viewBox).
- Root `brand/solaris-brand-r1.zip` — same as above.
- Root `BRAND_GUIDELINES.pdf` / `INTEGRATION.md` — mirrors of kit files (read; kit copies kept).

## 3. Official font source (obtained, not pre-existing)

- Upstream repository: `https://github.com/vercel/geist-font` (read 2026-12-01; licenses OFL-1.1; Geist Sans + Mono + Serif + Pixel confirmed present).
- Distribution used: npm `geist@1.9.2` (`https://registry.npmjs.org/geist/-/geist-1.9.2.tgz`), the documented official install channel.
- Subset extracted to `artifacts/study-fonts/`: `Geist-Medium.ttf`, `Geist-Medium.woff2`, `Geist-Regular.woff2`, `GeistMono-Regular.woff2`, `GeistMono-Medium.woff2`, `GeistSerif-Regular.woff2`, plus `NPM-PACKAGE.json` provenance. Binaries are git-ignored; re-download procedure is §3 of `03-font-licensing.md`.
- IBM Plex Serif (comparative reference, official `https://github.com/IBM/plex`, OFL-1.1 © 2017 IBM Corp.): `study-fonts/IBMPlexSerif-Regular.ttf`, `IBMPlexSerif-Medium.ttf` via `.../IBM-Plex-Serif/fonts/complete/ttf/IBMPlexSerif-{Regular,Medium}.ttf`.
- License: SIL Open Font License 1.1 (per upstream `LICENSE.txt`/`OFL.txt` + kit guidelines). No production dependency introduced.

## 4. Authorization scope reminder

Read access to §1–§2 externals is expressly authorized (contract §1.3). No other external directories, personal files, credentials, or projects were accessed. No external file was modified, executed, or moved.
