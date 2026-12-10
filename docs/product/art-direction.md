# Solaris UI — Artistic Direction

Status: approved provisional direction. Concrete values require Design Lab
validation. Accessibility takes precedence over cosmetic preferences.

This document does not replace `DESIGN.md` (canonical brand assets) or
`docs/standards/*` (current implementation contracts).

## Provisional direction: Refined Precision

Qualitative composition, for reference only:

- Refined: 55%.
- Precision: 32%.
- Contemporary: 14%.

These proportions are conceptual references, not measurable requirements.

Relevant inspiration includes Linear, Apple, Brex, and ElevenLabs, without
copying their visual identities.

## Approved visual principles

- Purely achromatic neutral foundations.
- Monochromatic primary actions by default.
- Saturated but controlled contextual colors.
- Avoid pastel-dominated palettes.
- Subtle tonal borders.
- Refined and restrained elevation, primarily for overlays.
- Flat and outlined surfaces as predominant approaches.
- Adaptive geometry and restrained rounding.
- Compact desktop density.
- Approximately 28px default desktop control height as an experimental
  reference, subject to per-component validation and accessibility and
  touch requirements.
- Contextual gradients and transparency.
- Instrument Sans for interface typography.
- IBM Plex Mono for technical content.
- Predominant font weights of 400 and 500.
- Selective lighter typography.
- Serif typography permitted for selected institutional communication.

Current implementation differs: the library currently ships Geist Sans, Mono,
and Serif faces; see `docs/guides/theme-customization.md#fonts`. The Instrument
Sans / IBM Plex Mono direction is a target pending Design Lab validation, not
a description of current behavior.

Exact colors, typography configurations, spacing, scales, radii, and timings
remain subject to Design Lab validation.

## Component-specific direction

- **Button:** monochromatic primary actions, refined depth, subtle tonal borders.
- **Input:** outlined default and filled alternative.
- **Card:** flexible flat and outlined surfaces.
- **Select:** preserve visual integration between form field and open overlay,
  without requiring a specific DOM containment strategy.
- **Focus:** visible external monochromatic focus treatment as the initial
  candidate.

## Iconography

Maintain an original Solaris icon system.

Approved direction:

- Sophisticated and balanced geometry.
- Outline, Solid, and Duotone variants.
- Hybrid geometry reuse and independently authored variants.
- Selective variant availability.
- Optical corrections.
- Quality over forced variant parity.
- Predominantly rounded stroke endings as an initial direction.
- Monochromatic default duotone rendering.
- Controlled dual-color rendering.
- Selective and complete registration.
- Consistent rendering capabilities for Solaris and external icons.
- Optional generic and semantic animations integrated with Motion.

Current implementation: built-in outline icons with generated Solid/Duotone
overrides and rounded-square fallback for missing art; see
`docs/guides/icons.md`. Artificial fallback variants must not be claimed as
complete parity in the target system.

Pilot validation concluded: the Iconography Pilot approved 18 concepts
(42 SVGs) with a 1.75 standard weight, predominantly round endings and
joins, selective variant availability, and real negative spaces. Normative
construction criteria live in `docs/standards/icon-design-standard.md`;
that standard is the authority for artistic decisions and iconographic
criteria.

## Motion

Adopt refined, fluid, and contextual interactions.

Approved direction:

- Native-first hybrid CSS and Web Animations API execution.
- Optional spring primitives where justified.
- Official and custom motion profiles.
- Reduced-motion precedence.
- Functional, expressive, and decorative motion.
- Interruptible transitions.
- State and geometry continuity.
- Shared indicators and coordinated transitions.
- Reusable primitives and component-specific behavior.
- Package and selective source distribution where appropriate.

Current implementation contract remains
`docs/standards/motion-standard.md` (tokens, profiles, reduced-motion guards,
interruption behavior). Preserve valuable existing implementations, in
particular Select and Segmented Control animations.

The existing Motion Lab is not the definitive future Motion Studio.

Exact profiles, durations, curves, and spring parameters require implementation
and visual validation.
