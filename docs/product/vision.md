# Solaris UI — Product Vision

Status: approved product direction. This document states positioning and scope.
It does not describe implementation. For current implementation contracts, see
`docs/overview/start-here.md` and `docs/architecture/architecture.md`.

## Identity

Solaris UI is an independent Angular-first UI ecosystem for enterprises,
independent developers, and designers.

- Preserve the Solaris name and canonical logo assets.
- Canonical brand source of truth remains `DESIGN.md` and `docs/assets/brand/`.
- This document does not establish new brand geometry, palette, or usage rules.

## Positioning

Solaris combines:

- Comprehensive UI capabilities.
- Professional visual quality.
- Deep customization.
- Accessibility.
- Developer experience.
- Headless primitives.
- Selective source ownership.
- Resources for developers and AI agents.

## Conceptual domains

These domains are conceptual responsibilities, not mandatory package boundaries.

- **Design System:** foundations, themes, presets, icons, motion.
- **Development:** primitives, components, charts, rich text editing.
- **Resources:** blocks, templates, examples, patterns.
- **Developer Tools:** CLI, registry, migrations, AI-oriented tooling.

No package split is authorized by this document. See
`docs/architecture/target-architecture.md` for candidate package boundaries.

## Principal consumer

Cohort, formerly Educare, is a principal consumer of Solaris.

- Cohort is not the public identity of Solaris.
- Component token renames remain breaking changes for consumers such as Cohort.

## Package naming

- Current published package: `@educarehq/solaris-ui`.
- Internal workspace alias `@solaris-ui/angular` is never published; see
  `docs/overview/start-here.md`.
- Preferred future namespace: `@solaris-ui/*`.
- The future namespace is pending ownership and availability confirmation.
- No rename or migration is authorized by this document.

## Licensing and commercial model

Unresolved. Licensing and commercial models remain undecided.

- Preserve future commercial flexibility.
- Do not introduce premature monetization requirements.
- Do not add license enforcement, paywalls, or tiered restrictions.
