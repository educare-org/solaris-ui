# 15 — Phase 03 Preparation (Design Foundations handoff)

> Language: English (permanent planning artifact).
> Contract ref: `phase-02/PHASE_SPEC.md` §18. Recommendations only — no tokens implemented, no abstractions created, no production touched.

## 1. Token work (from 1284 inventoried defs, phase-01 `02-design-foundations.md`)

- Reuse the primitive/semantic/component tier + family/state contracts (solid/soft/border/foreground/on-solid) — healthy per `09-contrast-matrix.md` (all fore/soft PASS).
- Fix before freezing: light `success-solid` on-solid (3.20), dark `danger-solid` on-solid (3.47), light `tertiary` restricted to non-essential text (4.12). Decide: adjust solid vs on-solid ink per family.
- Keep disabled = opacity-50 mechanism; do NOT invent a disabled palette. Validate blended values in theme matrix (light body 3.10 noted).
- Confirm Carbon-adjacent foundations vs current neutrals (light page `#ffffff` vs candidate `#ffffff` — aligned; dark page `#0a0a0a` = candidate) and the institutional accent: real `--solaris-primary-solid` (`#3f5dca` light) vs candidate `#4463E0` — measure, then freeze one value per theme; hover/active darkening already improves contrast (keep the direction).
- HC/HC-dark as-is (exemplary) — regression-guard them first.

## 2. Typography

- Adopt Geist Sans (UI/display) + Geist Mono (code/data); `tnum` utility for data contexts; proportional default for prose.
- Serif decision pending (§20): recommended Geist Serif display-only; if adopted, add ONE display token (editorial), never a functional serif.
- Preserve the four font-family contracts; extend, don't replace, if serif is approved.
- Type scale + line-height/density mapping belongs to Phase 03 with zoom/reflow evidence (phase-01 backlog item 5).

## 3. Geometry/surfaces/density

- Radius: restrained scale (studies suggest 6/8/10 + pill); borders-first elevation; strong treatments for interactive boundaries; 2px/3px focus ring in primary-solid.
- Three density postures over the existing 3×3 size×density matrix — no contract changes.
- Bundle watch: foundations must stay within the 420 kB Brotli budget (399.79 kB baseline); measure font-loading strategy effect (woff2, subsets) if fonts ship with themes.

## 4. Dependencies & sequencing

- Motion (Phase 04): focus/transition timings; brand single-shot finalization.
- Icons (Phase 05): geometry/radius interplay with icon optical size.
- Components (Phase 06): pilots consume the frozen tokens; dialog-overlay evidence + focused-state capture + component contrast sweep scheduled there.
- Charts (Phase 07): categorical/sequential/diverging palettes separate from feedback; vivid-on-neutral validated per theme + color-vision non-color cues.

## 5. Suggested Phase-03 acceptance

Theme/state contrast matrix (real tokens, all themes incl. HC), zoom/text-resize/reflow evidence, pilot captures (button/input/select/card), contract tests for new/changed tokens, bundle delta, human approval of frozen values.

## Resumo (pt-BR)

Handoff estruturado: reutilizar tiers e contratos, corrigir 3 pares antes de congelar, decidir acento real vs candidato, serif como extensão opcional, HC como referência travada, sequência e aceite da fase 03 definidos.
