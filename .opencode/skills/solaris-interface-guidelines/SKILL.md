---
name: solaris-interface-guidelines
description: Solaris interface quality rules adapted from Vercel Web Interface Guidelines. Use when implementing or reviewing components, layouts, forms, interaction, visual precision, typography, performance, or hydration behavior.
---

# Solaris Interface Guidelines

Original Solaris skill. Adapts principles from Vercel `web-interface-guidelines` (MIT, Copyright (c) 2025 Vercel Labs; upstream `main` at `434b7f91364665f2f733b310ec54809bf8f37937`, consulted 2026-12-01: `README.md`, `AGENTS.md`, `LICENSE`) to Solaris contracts. No Vercel identity, copywriting voice, or React/Next.js API is imported.

Solaris normative docs are sovereign on any conflict: `docs/standards/accessibility-standard.md`, `docs/standards/component-standard.md`, `docs/standards/styling-and-tokens.md`, `docs/standards/motion-standard.md`, `docs/standards/i18n-standard.md`, Master Plan 2.0, DECISIONS.md.

## How to use this skill

1. Identify the surface: component, layout, form, overlay, navigation, data display.
2. Apply § Accessibility first, then § Interaction, § Visual precision, § Typography, § Performance.
3. Separate universal rules from Vercel-specific preferences (§ Rejected / not imported).
4. Validate with real rendered evidence (both themes, applicable locales, zoom, density). Markup-only review is NOT a pass.

## Accessibility (MUST)

- MUST support full keyboard operation per WAI-ARIA APG patterns (`https://www.w3.org/WAI/ARIA/apg/`).
- MUST show a visible, unobscured focus indicator via `:focus-visible` (never `outline: none` without replacement); sticky/fixed elements MUST NOT cover focus.
- MUST manage focus: trap in Dialog, move into overlays on open, restore on close; arrow-key navigation for menu, Select, Tabs, command surfaces.
- MUST provide accessible names for every interactive element; icon-only controls MUST have `aria-label` (translatable via `ariaLabelKey`); decorative content MUST be `aria-hidden`.
- MUST NOT communicate state by color alone; pair color with icon, text, or ARIA.
- MUST keep hit targets >= 24px (Solaris target 44px; compact density MUST document its 44px hit area or deliberate exception); adjacent interactive zones MUST have no dead zones.
- MUST respect `prefers-reduced-motion` (doubled guard) and `data-reduced-motion`; motion MUST NEVER be the only state channel.
- MUST honor zoom and reflow; NEVER disable browser zoom; mobile `<input>` font-size MUST be >= 16px.
- MUST support forced-colors where applicable; focus and selection MUST remain identifiable.
- WCAG 2.2 AA is the normative reference; APCA is complementary only.

## Interaction (MUST / SHOULD)

- MUST respond immediately to input; state updates stay synchronous even when a transition runs longer.
- MUST provide hover, active, focus-visible, disabled, loading, error, and empty states where applicable; loading buttons keep their label plus an indicator.
- MUST prevent duplicate submission for in-flight requests (disable + idempotent handling); MUST surface async results via `aria-live` (polite; assertive only for critical).
- MUST confirm destructive actions or provide Undo with a safe window.
- SHOULD delay the first tooltip in a group and show subsequent peers without delay; tooltips MUST be dismissible, hoverable, and persistent per WCAG 1.4.13.
- SHOULD set `overscroll-behavior: contain` in modals/drawers; page-level rubber-band suppression (`none` on `<html>` under `@media (pointer: fine)`) is allowed only with hybrid-device testing and preserved mobile pull-to-refresh.
- MUST provide a tap/click + keyboard alternative for every drag, swipe, pinch, or path gesture unless the gesture is essential.
- MUST use native links (`<a>`) for navigation; NEVER substitute `<div onClick>` / `<button>` for links.
- Library vs application: the library owns control behavior, states, focus, and tokens; URL state, data fetching, and business routing belong to the consumer unless a contract says otherwise.

## Visual precision (Solaris identity preserved)

Quiet Precision & Fluid Intelligence, Carbon direction, neutral-by-default, contained geometry, subtle borders, Engraved finish, flat appearance, Geist typography, surface hierarchy, chromatic customization. This skill adds execution rules; it does not rebrand Solaris.

- MUST align deliberately (grid, baseline, edge, optical center); no accidental placement.
- SHOULD apply optical correction (±1px) only when perception beats geometry; NEVER scatter arbitrary offsets.
- MUST keep nested radii concentric (child <= parent) where geometry applies.
- MUST preserve negative space; no arbitrary ornament, gradient, shadow, or decorative border.
- SHOULD balance text/icon lockups (weight, size, spacing, color) without copying Vercel's visual identity.
- MUST keep borders and elevation consistent; focus MUST gain contrast on `:hover`/`:active`/`:focus`, not lose it.

## Typography and content

- MUST keep hierarchy legible; tabular numerals (`font-variant-numeric: tabular-nums` or Geist Mono) for comparisons.
- MUST design empty, sparse, dense, and error states; every screen offers a next step or recovery path (no dead ends).
- MUST keep `<title>` contextual; headings hierarchical with a skip link; `scroll-margin-top` for anchored headings.
- MUST handle short, average, and very long user content (truncation, wrapping, line-break discipline; no widows/orphans in display copy).
- MUST preserve Solaris language policy: pt-BR + en-US + es-419 dictionaries; English product/market terms stay untranslated; labels and errors stay consistent and translatable.
- MUST use the `…` character (never `...`); MUST persist locale-aware dates, numbers, and currencies.
- SHOULD prefer inline help over tooltips; inline skeletons MUST mirror final content to avoid layout shift.

## Performance and responsiveness

- MUST ship responsive layouts verified on mobile, laptop, and ultra-wide; respect safe areas (`env(safe-area-inset-*)`); fix overflow instead of hiding scrollbars.
- MUST prevent layout shifts (explicit dimensions, reserved space, stable skeletons).
- MUST keep SSR/hydration safe: no lost focus or value after hydration; date/time rendering MUST NOT mismatch.
- SHOULD prefer flex/grid over JS measurement; batch reads/writes; keep main-thread work minimal; prefer compositor-friendly motion properties.
- MUST NOT virtualize solely on item count; virtualize on measured need with representative device testing.
- Video-over-GIF and font-subsetting tactics are allowed when measured; React-only prescriptions (Suspense timing, re-render tooling) MUST NOT be stated as Angular rules.

## Antipatterns (NEVER)

- NEVER `transition: all`; list explicit properties.
- NEVER `outline: none` without a visible replacement.
- NEVER disable zoom, paste, or keyboard paths.
- NEVER use color alone for status.
- NEVER leave dead interactive zones or dead-end screens.
- NEVER copy Vercel copywriting voice (Title Case, `&`, numerals) into Solaris docs or UI strings.
- NEVER impose URL, HTTP, or business-logic requirements on library components without a contract.

## Validation

- Rendered evidence in both themes; applicable locales; keyboard-only pass; focus visibility and order; target sizes; reduced-motion pass; zoom 200% + reflow; forced-colors spot-check where applicable.
- Record BLOCKED when no vision-capable review is possible; no markup-only aesthetics verdict.
