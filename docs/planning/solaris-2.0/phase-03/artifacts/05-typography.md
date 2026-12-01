# 05 — Typography System (03D)

> Language: English.

## 1. Integrated stacks

- Sans: `'Geist Sans', 'Geist', Inter, system-ui…` (Geist-first, Inter fallback preserved).
- Mono: `'Geist Mono', 'JetBrains Mono'…` (Geist-first).
- Display: `'Geist Sans', 'Space Grotesk'…` (Geist-first, Grotesk preserved as fallback).
- Serif: `'Geist Serif', 'IBM Plex Serif'…` (Geist Serif as optional editorial extension; Plex retained as fallback, not removed; no forced serif loading).

## 2. Source, versions, licensing, distribution

- Upstream: `https://github.com/vercel/geist-font` (SIL OFL-1.1). Distribution reference: npm `geist@1.9.2` (phase-02 provenance, `study-fonts/NPM-PACKAGE.json`).
- **No font binaries bundled in this phase; no new npm dependency added.** Rationale: §8 authorizes incorporation of official files, but also prohibits unauthorized npm deps; to avoid bundle/commit risk, integration is token-level (stacks + fallbacks) with consumer-controlled loading. Showcase wiring (Fontsource Inter/Grotesk/Plex/Mono) untouched; Geist loading is opt-in per `07-customization.md` (consumer adds `@fontsource/geist-sans`/`geist-mono` or self-hosted WOFF2).
- Impact: zero bundle delta from typography in this phase (verified: no binary added, no CSS `@font-face` emitted by library). When consumers add Geist WOFF2 (subset, weights 400/500/600), measure Brotli delta before freezing (budget 420 kB; baseline 399.79 kB leaves ~20 kB headroom — subsets recommended, full families discouraged).
- Tabular numerals: `tnum` utility recommended for data contexts (phase-02 validated GSUB); proportional default for prose. Validation across en-US/pt-BR/es-419 (accents, expansion, long labels) scheduled with pilots in `10-validation.md`.

## 3. Preserved contracts

- Sizes/weights/line-heights/letter-spacing untouched; headings/body/labels/captions/technical/editorial mappings unchanged; consumer font override (own stack) keeps working.
