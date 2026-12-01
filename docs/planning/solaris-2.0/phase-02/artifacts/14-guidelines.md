# 14 — Consolidated Brand Guidelines (Solaris Orbital System)

> Language: English (permanent planning artifact).
> Contract ref: `phase-02/PHASE_SPEC.md` §17. Source of truth per decision: kit manual (`brand/KIT-BRAND-GUIDELINES.md`, vBalanced-R1) for §1–§4; this file consolidates with phase-02 evidence. Status per item: APPROVED (maintainer), PROPOSED (pending §20), CANDIDATE (exploration).

## 1. Concept (APPROVED)

Solaris · Orbital System · centered core, concentric orbit, rotational balance, controlled negative space. Monochrome-first, straight terminals, no gradients/shadows/glow.

## 2. Symbol (APPROVED geometry; assets FINAL pending human acceptance)

120×120 grid, center (60,60), orbit r=39/stroke 10, core r=13.5, −35°, gaps 36°, 180° symmetry, butt caps. Files: `artifacts/wordmark/` context + `brand/assets/symbol*.svg` (currentColor + `#171717`/`#F5F5F5` pairs). Never redraw from math; never recolor parts; never skew.

## 3. Wordmark (direction APPROVED; final curves PROPOSED)

Lowercase `solaris`, Geist Sans Medium 500, tracking −0.034em candidate. Final outlines: `artifacts/wordmark/wordmark*.svg` (paths only, verified). Minimum h=16px.

## 4. Lockups (PROPOSED)

Horizontal (symbol ×0.75 + 18px gap + text) and vertical; min horizontal width 100px. Files: `artifacts/wordmark/lockup-{horizontal,vertical}*.svg`. One recommended option per orientation per theme.

## 5. Clear space & minima (PROPOSED)

10 grid units beyond visible ink; symbol ≥16px; lockup-H ≥100px; wordmark h≥16px. Do not impose the lockup floor on the symbol.

## 6. Monochrome & backgrounds (APPROVED direction)

`#171717` on light, `#F5F5F5` on dark; works on Solaris Blue accent surface. `<img>` uses explicit-ink assets; inline SVG may use `currentColor`. Accessible name `Solaris` on communicative instances; decorative repeats hidden.

## 7. Misuse (binding)

No gradients/shadows/glow; no recoloring parts; no stretching; no Inter/Arial substitution; no PNG tracing; no text-element "wordmarks"; no looping brand animation in chrome; no lockup rearrangements.

## 8. Institutional color relation (CANDIDATE)

Carbon direction: achromatic foundations + Solaris Blue accent + distinct semantic/chart palettes; blue ≠ default interactive color. Measured anchors: identity ~18:1; primary/white 5.11:1; fix-flags for Phase 03 (success-light on-solid, danger-dark on-solid, tertiary-light). Full matrix: `09-contrast-matrix.md`.

## 9. Motion (preliminary, Phase 04 owns)

Single-shot 180° orbit, 800ms exploratory, reduced-motion off-switch; never loop in headers/nav; contextual (institutional/loading) only.

## 10. Accessibility & integration (binding where stated)

Named communicative use; HC/HC-dark parity (measured PASS); SSR-safe static SVG (no external fetch, no inline-style dependency); Angular: inline SVG or explicit-ink `<img>` — no innerHTML/bypassSecurityTrustHtml/arbitrary injection (per `KIT-INTEGRATION.md` §5, reconciled with token/icon rules).

## 11. Status ledger

APPROVED: concept, symbol geometry, wordmark direction, monochrome direction, misuse/integration rules. PROPOSED: final outlines, tracking, lockup proportions, clear space, minima, serif, scales, geometry/radius, elevation, animation, legal clearance. CANDIDATE: palette values, type scale, motion timings.

## Resumo (pt-BR)

Guidelines consolidadas com fonte de verdade por decisão e ledger de status. Nada do manual original sobrescrito; conflitos futuros resolvem-se aqui com referência explícita.
