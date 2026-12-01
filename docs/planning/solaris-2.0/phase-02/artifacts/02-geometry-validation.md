# 02 — Balanced R1 Geometry & Vector Validation

> Language: English (permanent planning artifact).
> Contract ref: `phase-02/PHASE_SPEC.md` §§4.2, 9.1, 9.4. The supplied SVGs are the geometric source of truth; nothing here reconstructs or replaces them.

## 1. Nominal specification (approved, D-GEOM-001)

Grid 120×120 · center (60, 60) · orbit radius 39 · stroke 10 · core radius 13.5 · rotation −35° (SVG coords) · nominal gap 36° · 180° rotational symmetry · butt caps.

## 2. Numeric verification (measured, `python`, 2026-12-01)

Endpoints parsed from the shipped paths:

| Point                  | Radius from (60,60) | Angle (SVG coords) |
| ---------------------- | ------------------- | ------------------ |
| (22.908796, 47.948337) | 39.000              | −162.0°            |
| (97.091204, 47.948337) | 39.000              | −18.0°             |
| (97.091204, 72.051663) | 39.000              | +18.0°             |
| (22.908796, 72.051663) | 39.000              | +162.0°            |

Derived: side gaps = 2×18° = **36.0°** (left and right); arcs = 180° − 36° = **144.0°** each; 144+144+36+36 = 360°. Rotation transform `rotate(-35 60 60)` present on the orbit group; point-reflection symmetry maps arc 1 ↔ arc 2 (180° symmetry holds by construction of the mirrored endpoints).

**Result: PASS** — shipped geometry matches the nominal specification to 3 decimals. The `outline_wordmark.py` generator (§9.2) uses the same closed-form math (`s=39`, `a=18°`) and reproduces these exact endpoints; it is kept as reference only — supplied paths are NOT regenerated from it (contract §4.2).

## 3. Static vector hygiene (measured, `Select-String` over all 14 kit/proxy SVGs)

- No `<script`, no event-handler attributes (`onload|onerror`), no `<image`, no `data:image`/base64, no external references. The single `http` match in every file is the `xmlns="http://www.w3.org/2000/svg"` namespace URI (not a fetch).
- No `<text>` elements in symbol or proxy assets (proxy wordmark/lockups are pure `<path>` outlines — but in Inter, NOT Geist; see `03-font-licensing.md`).
- `role="img"` + `<title>Solaris</title>` + `aria-label="Solaris"` present on all brand SVGs.
- `currentColor` variants (`symbol.svg`, `wordmark*.svg` currentColor set, lockups currentColor set) valid for inline SVG; explicit `#171717` / `#F5F5F5` variants valid for `<img>` use (consistent with `KIT-INTEGRATION.md` §5).
- ViewBoxes: symbol `0 0 120 120`; favicon cropped `12 12 96 96` + dark tile `rect rx=18 fill #0A0A0A`; wordmark proxy `0 0 172.6904 52.6045`; lockup-H `0 0 264.6904 90.0000` (90px symbol canvas ×0.75 scale + 18px gap + text); lockup-V `0 0 180.6904 165.6045`. All coherent with their content; no clipping of ink.

**Result: PASS** — static assets are clean, self-contained, theme-compatible (`currentColor` + explicit pairs).

## 4. Motion study (reference only)

`previews/symbol-motion-study.svg` rotates the orbit group −35° → 145° (i.e. +180°) once (`800ms cubic-bezier(.22,1,.36,1)`, fill both) with `@media (prefers-reduced-motion: reduce)` disabling the animation. Geometry untouched (same paths). Timing/easing/profiles are Phase-04 matter; the single-shot (non-looping) direction is compatible with the future §9.7 constraints. **Kept as reference; nothing finalized.**

## 5. Favicon note

`favicon.svg` reuses the exact orbit/core paths on a `#0A0A0A` rounded tile. No automatic replacement of production/responsive favicons is proposed — production inventory is in `04-production-brand-inventory.md`. Any favicon change requires evidence of improvement + human approval (contract §9.4).

## Resumo (pt-BR)

Geometria aprovada confirmada numericamente (raio 39, gaps 36°, arcos 144°, simetria 180°). SVGs estáticos limpos e autocontidos. Motion study preservado como referência exploratória. Nenhum path reconstruído ou substituído.
