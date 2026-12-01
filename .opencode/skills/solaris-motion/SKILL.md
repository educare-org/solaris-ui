---
name: solaris-motion
description: Solaris motion system guidance for Angular, CSS, and Web Animations API. Use when adding, reviewing, or validating component motion, transitions, timing, interruption, reduced-motion, or performance behavior.
---

# Solaris Motion

Original Solaris skill for interactive UI motion. Written for Angular 22+, CSS, and native browser APIs. No external motion library is required or installed.

Normative anchors (sovereign): `docs/standards/motion-standard.md` (MUST guards), `docs/standards/accessibility-standard.md` (§ Motion), Master Plan 2.0 §4 (exploration candidates, not contracts), `docs/planning/solaris-2.0/phase-01/artifacts/03-motion.md` (measured baseline). Select and Segmented Control animations are preserved reference candidates.

References consulted 2026-12-01 (behavior and vocabulary only; no code copied, no dependency added): Transitions.dev catalog + skill (`Jakubantalik/transitions.dev` at `5658757b3b39f788f0e19824ba7803895bdc3f56`, custom license: use in products allowed, redistribution of the library as a competing kit forbidden); Remotion skills timing/interpolation/easing/spring organization (`remotion-dev/skills` at `10b5cd071dbddba63e0cf14f651a0dea529eae53`, license not stated for reuse — concepts only, no API transplant); Apple HIG Motion, Angular `animate.enter`/`animate.leave`, MDN Web Animations API, WAI-ARIA APG, WCAG 2.2, OpenCode Skills docs (compatibility references).

## Personality

Quiet Precision & Fluid Intelligence: functional precision with restrained organic fluidity.

- Respond immediately; let transitions take the time they need without blocking interaction.
- Moderate speed, natural deceleration, subtle physicality, spatial continuity.
- Understated by default; expressive only with justification. No gratuitous motion, no obstacles.

## Implementation hierarchy

1. CSS transitions and keyframes.
2. Native Angular enter/leave (`animate.enter` / `animate.leave`, `@starting-style` where needed).
3. Web Animations API (`Element.animate()`, `document.getAnimations()` for inspection).
4. Justified physical or spatial primitives (selective springs, shared-element continuity).
5. External libraries only with explicit approval. NEVER introduce GSAP, Motion, or Remotion as a runtime dependency in this task.

Do NOT use the legacy Angular animations package for new work without justification and applicable authorization. Child `animate.leave` runs only within the same component template; for child components, bind leave on the host in the parent template and always call `animationComplete()` (or configure `MAX_ANIMATION_TIMEOUT`).

## Rules

- MUST honor `prefers-reduced-motion` with the doubled guard (media query + `:host-context([data-reduced-motion='true'])`); profiles Off/Subtle/Standard/Expressive and global Solaris settings defer to reduced motion. Standard is the planned default; definitive values are set in Phase 04, not here.
- MUST keep motion out of the critical state path: state and outputs stay synchronous; only DOM detach may delay (with `data-closing` + `pointer-events: none` + `aria-hidden` where applicable).
- MUST list explicit animated properties; NEVER `transition: all`.
- MUST prefer compositor-friendly properties (`transform`, `opacity`); layout animation needs justification + measurement.
- MUST clean up: cancel obsolete callbacks on interrupt, destroy, or preference change; no orphan timers or listeners; no permanent indiscriminate `will-change`.
- MUST NOT depend on motion to communicate essential information; no flashing loops; no continuous decorative loops by default; autoplay motion > 5s alongside content needs pause/stop/hide.
- SHOULD separate timing from visual effect: one normalized progress (0..1) derived per intent, then mapped to each property (see `references/timing-and-easing.md`).
- SHOULD enter with decelerate, exit with accelerate; end `animation` shorthands with `both` fill so exits hold until detach.

## Procedure

1. Name the intent (feedback, spatial, expressive) and the trigger/element.
2. Pick the lowest hierarchy rung that solves it; reuse shared keyframes/mixins when they fit, local keyframes when the component needs its own signature.
3. Define interrupt behavior up front: cancel, reverse, retarget from the current visual state; see `references/interaction-patterns.md`.
4. Document the signature in the component doc: intent, animated properties, duration/easing source, reduced-motion behavior.
5. Validate per `references/validation.md` with real motion evidence (recordings or live demos, never a static screenshot).

## References (load on demand)

- `references/timing-and-easing.md` — contextual easing, interpolation, delay/stagger, controlled elasticity.
- `references/interaction-patterns.md` — per-pattern principles (press, selection, overlays, accordion, loading, content change, reorder, icon transitions).
- `references/validation.md` — interruption, reduced-motion, keyboard/focus, SSR/hydration, performance checklist.

Solaris Motion is planned to evolve into a module usable without the visual component catalog (primitives, tokens, profiles, utilities, configuration). Logical separation is a Phase 04 concern; physical extraction and distribution remain Phase 09. No package, provider, or public motion API is created in this task.
