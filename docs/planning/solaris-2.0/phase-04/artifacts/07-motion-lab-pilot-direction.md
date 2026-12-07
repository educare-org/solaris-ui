# Phase 04 — Motion Lab Pilot Direction (Profiles + Easing Explorer + Orbital)

> Pilot composition produced under the visual-redesign task
> (`06-motion-lab-visual-redesign-brief.md` §8). Scope: the three pilot
> sections only; all other sections intentionally untouched until human
> approval of this direction. Language: English (permanent planning artifact).

## 1. What changed (showcase page only, no library/global changes)

- Profiles: per-profile cards with labeled origin/destination lanes, three
  staggered entrance boxes per track, simultaneous comparison, manual replay,
  and a live effective-parameters readout sampled via `getComputedStyle`
  (duration, spatial distance, stagger step per profile card).
- Easing Explorer: labeled experiment stage with origin/destination markers,
  unit-suffixed controls (`150 ms`, `4 px`), selectable curve cards with
  time/progress axes, 100%/0% ticks, an overshoot zone above the 100% line
  (elastic is no longer clipped), and a live CSS readout of the selection.
- Orbital Rotation: institutional stage at destaque size (default 96px,
  production sizes 16–160px with `px` units), canonical specification caption,
  and a live timing readout sampled from the running animation.
- Transversal: compact `Experimental` pill, contained (non-full-width) pilot
  buttons, consumption examples collapsed by default (`expandable`,
  `collapsedLines: 8`).

## 2. Preserved contracts

- All e2e testids and behavior selectors intact; orbital keyframes, geometry,
  timing (180°, 680ms, fluid), and reduced-motion guards untouched.
- Triple locale with identical key sets (`pt-BR`, `en-US`, `es-419`).
- No `transition: all`, no `!important`, no raw spacing values, no new
  animations without the doubled reduced-motion guard (no new guards were
  needed: new layout elements are static; animated selectors are unchanged).

## 3. Independent design review (read-only)

- Verdict: **APPROVE WITH ADJUSTMENTS** — no blocking Must items.
- Should 1 (orbital SIZE overflow at intermediate widths): contained with
  `min-width: 0` on the side column plus `max-width: 100%` and `overflow-x:
auto` on panel segmented controls.
- Should 2 (mobile stacking of the control row): the `auto-fit` grid already
  collapses to one column; verified with a 390px capture (see §4).
- Should 3 (8px SVG ticks): technical exception documented below.
- Nice 4 (spec line breaking mid-token): `overflow-wrap: break-word` on the
  spec value so breaks prefer the `·` separators.
- Nice 5 (empty stage at small production sizes): accepted as-is; the 96px
  default carries the institutional protagonism.

## 4. Evidence

- `captures/motion-lab-light.png` (full page), `motion-lab-dark.png`
  (full page), `motion-lab-reduced.png`, `motion-lab-orbital-mid.png`
  (paused at 340/680ms) — renewed by the chromium e2e run, 14/14 PASS.
- `captures/motion-lab-mobile.png` (390px viewport, light) — responsive spot
  check for Should 2.

## 5. Technical exception (8px SVG chart labels)

The easing-chart tick/axis labels use `font-size: 8px` in SVG user units
(`motion-lab.scss`, `.motion-lab__curve-tick`,
`.motion-lab__curve-axis-label`). No `--solaris-*` font token applies:
chart micro-labels scale with the `viewBox`, and the smallest Solaris text
token would dominate the chart geometry. The labels are redundant by design
(each card repeats its curve name and `cubic-bezier()` value in token-sized
text below the chart), so no information is conveyed by size or color alone.
Recorded here instead of a code comment per the `// Exception:`-only policy.

## 6. Pending

- Human approval of this visual direction (required before remaining areas).
- After approval: Interactions, Presence, Stagger, Spatial Motion, Developer
  Reference, internal-navigation adaptation, and the §7 responsive/a11y
  matrix (high contrast, keyboard/focus, text expansion, ultra-wide).
