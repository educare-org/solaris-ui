---
version: 'alpha'
name: 'Solaris'
description: 'Solaris UI institutional visual identity — Quiet Precision and Fluid Intelligence. Definitive decisions, implementation references, and experimental values are labeled in prose; only Definitive values are normative.'
colors:
  carbon:
    tile: '#0A0A0A'
  favicon:
    ink: '#F5F5F5'
  neutral:
    interaction: '{colors.carbon.tile}'
typography:
  interface:
    fontFamily: 'Geist Sans'
    fontSize: 1rem
    fontWeight: 500
    lineHeight: 1.5
  interface-lowercase-wordmark:
    fontFamily: 'Geist Sans'
    fontSize: 1rem
    fontWeight: 500
    lineHeight: 1.5
  technical:
    fontFamily: 'Geist Mono'
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.5
  editorial:
    fontFamily: 'Geist Serif'
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.6
rounded:
  checkbox: 2px
  control-sm: 4px
  control: 6px
  card: 8px
  dialog: 10px
spacing:
  control-gap: 8px
  section-gap: 32px
motion:
  # Frozen public tokens: exit pairs fast 150ms + accelerate; enter pairs normal 300ms + decelerate.
  fast:
    duration: 150ms
    timingFunction: 'cubic-bezier(0.4, 0, 1, 1)'
  normal:
    duration: 300ms
    timingFunction: 'cubic-bezier(0, 0, 0.2, 1)'
  # Implementation reference (additive fundamental layer, not a frozen contract):
  # expressive 680ms is a global duration step, distinct from the brand-exclusive orbital below.
  expressive:
    duration: 680ms
    timingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)'
  # Definitive brand-exclusive value: single approved institutional motion, never a global default.
  orbital:
    duration: 680ms
    timingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)'
components:
  button-solid:
    backgroundColor: '{colors.neutral.interaction}'
    textColor: '{colors.favicon.ink}'
    rounded: '{rounded.control}'
    typography: '{typography.interface}'
  button-solid-hover:
    backgroundColor: '{colors.neutral.interaction}'
    textColor: '{colors.favicon.ink}'
    rounded: '{rounded.control}'
  button-flat:
    backgroundColor: 'transparent'
    textColor: '{colors.neutral.interaction}'
    rounded: '{rounded.control}'
  card:
    backgroundColor: 'transparent'
    textColor: '{colors.neutral.interaction}'
    rounded: '{rounded.card}'
  dialog:
    backgroundColor: 'transparent'
    textColor: '{colors.neutral.interaction}'
    rounded: '{rounded.dialog}'
  callout:
    backgroundColor: 'transparent'
    textColor: '{colors.neutral.interaction}'
    rounded: '{rounded.card}'
---

## Overview

Quiet Precision and Fluid Intelligence. Solaris is an institutional Angular UI framework for critical products: strict for maintainers, simple for consumers, minimum necessary code with maximum necessary reliability.

Surfaces are predominantly monochrome with straight terminals — no gradients, no shadows-as-decoration, no glow. Interaction is neutral by default: the Carbon neutral scale is the standard for buttons, checkboxes, radios, switches, navigation, tabs, segmented controls, dropdowns, selections, and table rows. Institutional blue remains available as a configurable primary; semantic success, warning, error, and info meanings are preserved with contrast and identifiability intact.

> Reference: this file follows the `google-labs-code/design.md` format specification (version `alpha`, consulted 2026-12-02) and the section conventions documented in `VoltAgent/awesome-design-md`. Normative Solaris contracts live in `docs/standards/*` and `docs/planning/solaris-2.0/DECISIONS.md`; on any conflict those documents win over this file.

### Status labels used in this file

- **Definitive** — maintainer-approved decisions (D-VISUAL-030 through D-VISUAL-040, D-BRAND-003, D-PHASE03-ACCEPT, D-MOTION-ARCH-001, Phase 04 Orbital Rotation approval, 04R-A reconciliations). Normative.
- **Implementation reference** — values already implemented in the codebase and used by primitives, but not frozen public contracts (the additive fundamental duration layer, Precision/Fluid/Elastic easings, profile mechanics). Follow the code; do not redefine silently.
- **Experimental** — Master Plan exploration candidates never approved as production contracts (exact institutional palette, final Geist vector outlines, tracking and kerning refinements, lockup proportions, chart palettes). Never present these as approved.

## Colors

The palette is rooted in high-contrast neutrals with reserved functional color.

- **Carbon tile (`#0A0A0A`)** — **Definitive** institutional base for the favicon tile and the neutral interaction scale. Predominantly monochrome application.
- **Favicon ink (`#F5F5F5`)** — **Definitive** monochrome light mark on the Carbon tile (D-BRAND-003, option C).
- **Solid neutral as primary-action finish** — **Definitive** (D-VISUAL-031). A solid neutral surface is a valid default for primary actions; institutional blue is a configurable alternative, never an obligation.
- **Color and appearance are independent responsibilities** — **Definitive** (D-VISUAL-032): solid neutral/colored/semantic, outline neutral/colored, flat, and tonal surfaces compose without spawning one public variant per color/appearance combination.
- **Semantic feedback colors** — **Definitive**: success, warning, error, and info keep their meaning with darkened light-theme values where contrast required it (D-FOUND-001). Never communicate state by color alone — pair color with icon, text, or ARIA.
- **Exact institutional palette beyond the above** — **Experimental**: reserved for future phases; do not invent institutional hues from this file.
- **Obsidian lab refinement** — **Implementation reference** (R3, lab-only; pending human validation for any global application): lab follows the institutional neutral and text tokens directly, so it tracks the effective theme through every activation path. The exact tonal refs below return to candidate status and are not applied: previous draft listed Obsidian Dark canvas `#070808`, sunken `#080808`, default `#141414`, elevated `#1b1b1b`, edge `#2b2b2b` and Light canvas `#fafafa`, sunken `#f5f5f5`, default `#ffffff`, edge `#e0e0e0`. No hex remains in components or pages, no new global theme, no changes to light, dark, high-contrast, high-contrast-dark, favicon, brand, header, or sidebar. Structural borders stay distinguishable from interactive borders and focus indicators; containment never costs contrast or identifiability.

## Typography

- **Geist Sans, interface** — **Definitive** (D-VISUAL-038, D-FOUND-003). Geist-first stacks with existing fallbacks; variable WOFF2 distribution; consumer may substitute stacks.
- **Wordmark direction B** — **Definitive**: Geist Sans Medium 500, lowercase `solaris`. Slightly negative tracking remains **Experimental** (kit candidate `-0.034em`, subject to optical refinement — D-WORD-002 remains PROPOSED; no tracking value is frozen in structured frontmatter).
- **Geist Mono, technical** — **Definitive** for code, tabular numerals, and technical readouts (`font-variant-numeric: tabular-nums` for comparisons).
- **Geist Serif, editorial extension** — **Implementation reference**: optional, never force-loaded; no IBM Plex Serif (D-VISUAL-038).
- **Final vector outlines, kerning, lockup proportions, clear space, minimum sizes, type scales** — **Experimental** (residual D-PEND-001 scope), except the definitive favicon composition and the implemented minima studies.
- **Weight discipline 400–500** — **Implementation reference** (R3, lab-validated): editorial display 400, page/section/card titles 500, body 400, labels 400–500, controls predominantly 500; semibold reserved for genuine emphasis. Hierarchy comes from scale, spacing, and contrast — never from heavier weights alone.

## Layout

- **Contained geometry** — **Definitive**: deliberate alignment (grid, baseline, edge, optical center); nested radii stay concentric accounting for the effective offset between edges (padding plus border-width) — never the same radius on outer container and inner indicator indiscriminately; negative space is preserved; no arbitrary ornament.
- **Reference pages** — **Definitive** (`showcase-content-standard.md`): fixed anatomy (`examples → installation → props`), shared header, 1:1 TOC, shared vertical rhythm.
- **Experience pages** — **Definitive** (04R-A, refined R3): per-route layout; study navigation tabs live inside the workspace outer frame (maintainer direction, final polish); workspace with stage absorbing height and playback attached to its bottom edge; contextual inspector with independent height (internal scroll on desktop, natural flow on narrow screens); contextual documentation; asymmetric composition; own headers; local spacing from existing tokens. Horizontal dividers span the full available width and connect to structural borders.
- **Prototypes** — **Definitive** (04R-A): temporary, isolated from production, explicitly marked experimental; promotion requires human approval.
- **No new layout frameworks or global shell changes** for a single Experience page — **Definitive** (04R-A).
- Spacing uses existing tokens only (`{spacing.control-gap}`, `{spacing.section-gap}` as scale anchors); raw `rem` values and invented global rhythm rules are forbidden.

## Elevation & Depth

- **Engraved finish** — **Definitive** (D-VISUAL-036): solid neutral buttons gain an approximately 1px discreet outline (face/border differentiation), precise finish, no deep elevation, no decorative gradients, no plastic look. Border-width stays 1px, so no dimensional shift between equivalent states.
- **Flat appearance** — **Definitive**: flat buttons carry no decorative border; outline and tonal/surface variants keep their existing contracts.
- **Focus gains contrast** — focus rings (`--solaris-focus-ring-*`) MUST gain contrast on `:hover`/`:active`/`:focus`, never lose it. Sticky/fixed elements MUST NOT cover focus indicators. Integrated focus (ring drawn inside the border, zero layout shift) is permitted only with preserved visibility and contrast — never a global `outline: none`.
- **Elevation is restrained and token-driven**; borders stay subtle and consistent. Never add glow, blur, or particle effects to institutional surfaces.

## Shapes

- **Radius ladder** — **Definitive** (D-VISUAL-033, D-FOUND-002): checkbox `{rounded.checkbox}`, small controls `{rounded.control-sm}`, default controls `{rounded.control}`, cards `{rounded.card}`, dialogs and larger surfaces `{rounded.dialog}`; radio circular; switch track and knob full capsule.
- **Switch geometry** — **Definitive** direction (D-VISUAL-035): elongated horizontal knob (capsule track plus capsule mover; candidate track 52x24, knob 28x18, inset 3px, full radii), proportionally scaled across sizes.
- **Checkbox geometry** — **Definitive** direction (D-VISUAL-034): predominantly square (candidate 2px radius), neutral when checked, preserved indeterminate state and identifiable checkmark.
- **Symbol geometry (Balanced R1)** — **Definitive** (D-GEOM-001, D-BRAND-001): 120x120 grid, center (60,60), orbit radius 39, stroke 10, core radius 13.5, rotation -35 degrees, nominal gap 36 degrees, 180-degree symmetry, butt caps. On numeric divergence, supplied SVG geometry wins.
- **Favicon composition, option C** — **Definitive** (D-BRAND-003): viewBox 0 0 100 100, Carbon tile 100x100 rx 15, uniform reframe translate(50 50) scale(.85) translate(-60 -60), Balanced R1 paths at kit precision, monochrome light mark, butt caps.
- **Callouts** — **Definitive** (D-VISUAL-037): neutral surface, full discreet border, contained radius, optional icon/title, editorial hierarchy. A vertical accent stripe is one permitted functional indicator, never a mandated default; semantic alerts may still use feedback colors. Refinement belongs to the owning phases.

## Motion & Micro-interaction

Personality: functional precision with restrained organic fluidity — respond immediately, let transitions take the time they need, understate by default.

- **Frozen public tokens** — **Definitive**: durations `fast` 150ms, `normal` 300ms, `slow` 600ms, `slower` 1200ms, `slowest` 2400ms, `autoplay` 5000ms, `exit = fast`, `instant` 0ms; `--solaris-motion-translate-sm` 4px; easings `standard`/`decelerate`/`accelerate`/`spring`/`linear`; `--solaris-motion-scale-enter` 0.96; `--solaris-motion-scale-active` 0.97. Never redefine silently.
- **Fundamental scale and Precision/Fluid/Elastic easings** — **Implementation reference** (additive layer: feedback 100ms, micro 160ms, short 240ms, medium 320ms, long 400ms, extended 520ms, expressive 680ms; `precision` (0.2, 0.75, 0.25, 1), `fluid` (0.16, 1, 0.3, 1) as primary aesthetic reference, `elastic` (0.22, 1.12, 0.36, 1) for selective overshoot). The `expressive` 680ms duration step is a global scale value, not the brand-exclusive orbital timing below. Balanced (medium 320ms) plus Fluid is the approved rhythm direction for new work — validated per primitive, never a remap of frozen tokens.
- **Profiles** — **Definitive** contracts, deterministic contextual behavior (04R-A): `off` (immediate, functional feedback preserved), `subtle` (halved distance, no decorative elasticity, no stagger), `standard` (explicitly selectable default that restores frozen values), `expressive` (1.5x distance, 40ms stagger, controlled). An explicitly selected nested scope always wins over an outer aesthetic scope.
- **Reduced motion** — **Definitive**: doubled guard (media query plus `[data-reduced-motion='true']`), OS preference, global and contextual settings; no aesthetic profile defeats it structurally. Motion is never the only state channel.
- **Orbital Rotation** — **Definitive** single approved brand motion: 180 degrees clockwise, `{motion.orbital}` (680ms, fluid), arcs group rotates jointly around its geometric center, core and wordmark static, opacity and scale constant, no overshoot, no loop, static under reduced motion, manual seamless retrigger only, never automatic, never imposed on consumers, never a default spinner. Replay MUST NOT tear down the symbol (04R-A reconciliation).
- **Interruption contract** — cancel, retarget from the current visual state, redirect on reopen, last interaction wins, no orphan timers/listeners/animations; dynamic preference changes never leave intermediate states.
- **Physics** — no generalist engine; CSS overshoot curves for selective rebound (never presented as simulation), interpolation for settling, real springs only with a concrete consumer and validation.
- **Stagger** — opt-in, capped, token-driven; availability for interaction never depends on decorative position.
- **Hybrid timeline (lab inspection only)** — **Implementation reference** (R3): compact play/pause/reset/scrub/elapsed/total/speed strip as the default control on temporally controllable studies (Easing, Orbital, Stagger multitrack with per-row start/duration/accumulated delay, shared playhead, per-row progress); scrub selects an instant and shows the matching state; no forced scrubbing where component contracts lack temporal control. A timeline inspects motion; it never alters institutional contracts.
- **Explicit laboratory overrides** — **Implementation reference** (R3): applying a selected or custom curve to a compatible study is explicit, local, reversible, target-identified, and restorable; never shared silently, never written to global tokens. Profiles compare production policies only; Orbital Rotation is excluded from overrides.
- **Contextual export** — **Implementation reference** (R3): Production mode (real tokens, mixins, contracts) vs Experimental mode (selected duration/curve/params actually applied; playback speed never folded in as duration). Presented in a collapsed Solaris Collapsible with correct syntax highlighting; CSS shown as CSS.

Implementation: `@packages/angular/src/styles/token/motion/_motion.scss`, `@packages/angular/src/styles/token/motion/_motion-profiles.scss`, `@packages/angular/src/styles/mixins/_motion-mixins.scss`. Future: logical separation now, physical extraction reserved (D-MOTION-ARCH-001).

- **Prior reconciliations confirmed after R3** — callouts carry no decorative stripe by default; Balanced + Fluid remains the new-work direction against frozen fast/normal recommendations (never a remap); structured frontmatter carries no experimental tracking or candidate values as definitive; institutional hues stay separate from component/semantic color roles. No exploration candidate was promoted to a definitive global token.

## Voice & Content Strategy

- **Language policy** — **Definitive**: maintainer communication in Brazilian Portuguese; permanent artifacts (docs, code identifiers, branch and file names, commits) in English; product dictionaries ship `pt-BR` plus `en-US` plus `es-419` with zero hardcoded text.
- **English proper nouns and market terms stay untranslated** across locales.
- **Every screen offers a next step or recovery path** — design empty, sparse, dense, and error states; no dead ends, no dead interactive zones.
- **Titles stay contextual**, headings hierarchical with a skip link; use the `…` character, never `...`; persist locale-aware dates, numbers, and currencies.
- **Inline help over tooltips**; inline skeletons mirror final content to avoid layout shift.

## Components

Component tokens below are shorthand; the full kit lives in `@packages/angular/src/lib` with per-component `docs/*.md` as the source of truth for props. Variants are separate entries with related key names.

- **Buttons** → `@packages/angular/src/lib/components/actions/button` — `{components.button-solid}`, `{components.button-solid-hover}`, `{components.button-flat}`. Engraved solid default; flat without decorative border; press feedback near 1% scale; disabled/loading states suppress motion; labels plus indicators for loading.
- **Cards and callouts** → `@packages/angular/src/lib/components/data-display/card` — `{components.card}`, `{components.callout}`. Contained radius, subtle borders; an accent stripe is permitted where a functional indicator is needed, never imposed as the default.
- **Overlays (Dialog, Popover, Tooltip, Drawer)** → `@packages/angular/src/lib/components/overlay` and `@packages/angular/src/lib/components/interaction` — anchor-oriented motion (dialog fades with discreet scale; dropdowns originate from the trigger; drawers travel directionally; tooltips move minimally); focus trap, focus restore, Escape, external interaction, and synchronous state preserved.
- **Selection and toggle** — continuity of selection indicators; rapid retargeting without restarting from origin; existing Select and Segmented Control motion preserved, never replaced with an inferior alternative.
- **Motion Lab (Experience page)** — `@apps/showcase/src/app/pages/motion-lab` — profile comparison under production policies, duration/easing playground with editable Bézier curve (pointer/touch/keyboard/numeric, overshoot/undershoot visible in reserved lane margins), journey distance control, hybrid timeline with scrub (playhead = time, indicator = eased visual progress), stagger multitrack, explicit local overrides with restore, press/selection/overlays/expand/spatial continuity, Orbital Rotation with production sizes plus lab sizes, simulated reduced motion, grouped contextual inspector (production/effective/override/experimental), contextual export, study notes. Experimental markers where applicable.

## Do's and Don'ts

- Do respond to input immediately; keep state updates synchronous even when a transition runs longer.
- Do list explicit animated properties; prefer compositor-friendly `transform` and `opacity`; end `animation` shorthands with `both` fill.
- Do use the Balanced + Fluid rhythm for new work: entrances around medium 320ms with Fluid `cubic-bezier(0.16, 1, 0.3, 1)`, exits with the accelerate/standard contract; frozen `fast` 150ms / `normal` 300ms tokens stay the production defaults and are never silently remapped.
- Do document each component motion signature: intent, animated properties, duration/easing source, reduced-motion behavior.
- Do confirm destructive actions or provide Undo; prevent duplicate submission; surface async results via `aria-live`.
- Never use `transition: all`, `outline: none` without a visible replacement, color alone for state, flashing loops, or motion as the only state channel.
- Never disable zoom, paste, or keyboard paths; never substitute `<div onClick>` or `<button>` for links.
- Never add glow, blur, particles, gradients, or decorative borders to institutional surfaces.
- Never reproduce external palettes or duplicate token tables by hand in new documents — reference the tokens.
- Never turn Master Plan exploration candidates (chart palettes, exact institutional hues, final tracking, lockup proportions) into approved values.
- Never present a primitive as implemented when it exists only as a visual concept.
