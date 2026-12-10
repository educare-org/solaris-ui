# Solaris UI — Target Architecture

Status: approved target direction. Current implementation contracts in
`docs/architecture/architecture.md` and `docs/standards/*` remain authoritative
until migration is explicitly authorized and executed.

Conventions used here:

- **Current:** implemented and enforced today.
- **Target:** approved direction, not yet implemented.
- **Candidate:** option under consideration, not a finalized contract.
- **Unresolved:** explicitly undecided.

## 1. Modular ecosystem

Target: a modular hybrid ecosystem.

Distinguish:

- Monorepo organization.
- Internal architectural libraries.
- Public npm distribution units.

Candidate public packages:

```txt
@solaris-ui/core
@solaris-ui/angular
@solaris-ui/icons
@solaris-ui/motion
@solaris-ui/charts
@solaris-ui/cli
```

Package names and physical boundaries remain subject to namespace availability
and implementation evidence.

Current: single published package `@educarehq/solaris-ui` with internal
`packages/angular` layout; see `docs/overview/start-here.md`. No package
creation or move is authorized by this document.

Rules for the target:

- RTE and Data Grid remain isolated domains with secondary entry points
  where appropriate.
- Keep foundations independent of Angular when beneficial: token definitions,
  preset contracts, icon metadata, pure mathematical utilities.
- Use coordinated versions where compatibility requires them and independent
  versions where advantageous.
- Preserve SemVer and Changesets; see `docs/workflow-and-release/release.md`.
- Migrate incrementally.
- Avoid circular dependencies, premature package proliferation, unrestricted
  shared utility modules, and artificial architectural boundaries.
- Applications consume the library. The library must not depend on showcase
  or platform applications.

No commitment to support additional frameworks.

## 2. Foundations

Target: four conceptual token layers.

1. Primitive tokens.
2. Semantic tokens.
3. Component tokens.
4. Component instance overrides.

Current: three tiers (Primitive / Semantic / Component) per
`docs/standards/styling-and-tokens.md`. Instance overrides are a target
addition, not current behavior.

Target rules:

- Structured token definitions are the canonical source, with automated
  generation of CSS custom properties, typed metadata, and required
  interchange formats.
- Evaluate DTCG compatibility and document necessary extensions.
- Exact token schemas and generation tooling remain undecided.

Distinguish:

- **Mode:** appearance and accessibility context.
- **Theme:** visual identity.
- **Preset:** complete design and behavior configuration.

Target preset support:

- Light, Dark, System, and high-contrast variants. Current high-contrast
  support is provisioned from the foundation; see
  `docs/standards/styling-and-tokens.md` and
  `docs/guides/theme-customization.md`.
- Global and locally scoped presets.
- Inheritance.
- Multiple simultaneous presets.
- Component-specific tokens.
- Controlled local overrides.
- Preset creation, customization, import, export, and sharing.

Presets may include colors, typography, density, geometry, elevation, motion,
iconography, and component customization.

Overlay content must preserve the appropriate scoped theme and preset context.

Current unit contract requires `px` for typography, spacing, sizing, and
radius; see `docs/standards/styling-and-tokens.md`. The target direction is
semantic and contextual measurement units instead of universal `px`
requirements. Migration requires evidence and accessibility review; do not
treat the target as implemented.

CSS custom properties remain the primary runtime customization mechanism.
CSS and SCSS remain supported implementation tools. Do not require Tailwind
CSS, CSS-in-JS, or other styling frameworks from consumers.

## 3. Component architecture

Target conceptual layers:

- Foundations.
- Headless Primitives.
- Styled Components.
- Patterns and Blocks.

Four complementary customization levels:

1. Presets and tokens.
2. Variants and composition.
3. Headless primitives.
4. Selective source ownership.

Target rules:

- Share behavior between styled and headless implementations where
  meaningful. Do not maintain manually duplicated implementations of the
  same behavior.
- Extract primitives only when they provide concrete benefits.
- Use compact direct APIs for simple components and composition-oriented
  APIs for complex components.
- Choose components, directives, host directives, services, and pure
  functions according to their responsibilities.
- Prefer native HTML semantics where possible.
- Use directives when augmenting existing elements without requiring
  ownership of an essential template.
- Use components when a capability requires its own structure or rendering
  boundary.
- Evaluate each capability independently.

Button, Input, Textarea, and Table are candidates for directive-oriented
implementations, not approved mandatory migrations. Current directive and
component contracts remain in `docs/standards/directive-standard.md`,
`docs/standards/component-standard.md`, and ADR-0004.

- Reuse existing Angular CDK infrastructure where advantageous, preserving
  Solaris contracts and visual independence.
- Maintain modern Angular APIs, Signals, strict TypeScript, appropriate
  Angular Forms integration, accessibility, localization, and SSR
  compatibility where applicable.
- Use consistent transversal contracts without forcing identical APIs on
  unrelated components.
- Adapt internal organization to actual complexity. Avoid arbitrary file
  length limits and excessive folder hierarchies.
- Breaking changes are allowed when justified and accompanied by documented
  migration; see `docs/architecture/public-api-policy.md`.

### Naming conventions (target)

- Component selectors: kebab-case.
- Attribute directive selectors: kebab-case.
- TypeScript classes: PascalCase.
- Inputs, outputs, methods: camelCase.
- Files and CSS custom properties: kebab-case.

Selector aliases and structural directives may require justified exceptions.
Actual compiler and tooling compatibility must be verified during
implementation. No selector migration is authorized by this document.

## 4. Data visualization and complex capabilities

Target: Solaris Charts as a sophisticated and extensible visualization system.

- Contextual monochromatic, accent, categorical, and semantic palettes.
- Refined and configurable auxiliary elements.
- Hybrid chart architecture.
- Framework-independent calculations where beneficial.
- Specialized chart capabilities.
- Optional zoom, brush, and synchronization.
- Data transition continuity integrated with Motion.
- KPI primitives and ready-to-use indicators.
- Future Chart Studio with data configuration, visual customization, and
  code export.

Streamgraph belongs to the product vision, not necessarily the initial
release. Renderer choices require technical evidence and benchmarks.

Preserve useful existing chart transition implementations.

Table and Data Grid are distinct capabilities, with selective sharing of
behavior.

Preserve and evolve the Solaris-owned Rich Text Editor. Do not replace its
engine indiscriminately. Preserve the validated shared rich-text content
security policy; see `docs/engineering/security-baseline.md` and
`docs/standards/forms-security.md`.

## 5. Distribution

Target: two official consumption models.

- Managed npm packages.
- Selective source installation through CLI.

Consumers may combine both models within the same application.

Target rules:

- Maintain one canonical implementation for package builds and registry
  generation.
- Allow configurable dependency ownership, with managed npm dependencies as
  the default where appropriate.
- Initial registry is static, versioned, and automatically generated.
- Registry content may include components, primitives, icons, motion,
  presets, charts, blocks, templates, and examples.
- Icon registration is complete and selective, with intentional variant
  availability per `docs/standards/icon-design-standard.md`.
- Resource metadata should cover identification, versions, dependencies,
  files, compatibility, tokens, examples, licensing, integrity, and
  migration where applicable.
- Registry consumers include CLI, Documentation, Studio, and AI-oriented
  tooling.
- Prepare extensibility for future third-party registries without
  implementing a marketplace or private hosting initially.

Initial CLI scope: `init`, `add`, `list`. Future capabilities (`diff`,
`update`, `doctor`, `migrate`) are not committed.

- Use a local installation manifest to track versions and integrity.
- Protect consumer modifications. Never silently overwrite customized
  source; see `docs/architecture/consumer-setup-policy.md`.
- Provide a future mechanism for communicating security updates affecting
  installed source copies.
- Test distributed source implementations, not only their canonical
  monorepo sources.

Current: `ng add` / generator-based setup only. No CLI or registry
implementation is authorized by this document.

## 6. Platform

Target: three independent Angular applications within the same Nx monorepo.

- **Website:** institutional positioning, editorial content, product
  discovery, functional demonstrations.
- **Documentation:** developer-focused navigation, contextual domain
  navigation, verified APIs, executable examples, versioned technical
  content, installation, accessibility, and migration guidance.
- **Studio:** professional workspace, preview canvas, contextual inspectors,
  preset creation, customization, and sharing.

Potential specialized tools include Component Studio, Icon Studio, Motion
Studio, Chart Studio, and Block Studio. Do not commit every tool to the
initial release. Icon Studio covers Explore, Customize, and Create as
approved direction; a future `solaris-iconography` skill references the
Icon Design Standard instead of duplicating it.

Target rules:

- Share infrastructure where useful while maintaining distinct experiences.
- Use Solaris itself whenever practical.
- Separate institutional platform styling from previewed consumer presets.
- Use static and client-side infrastructure initially, with SSR or
  prerendering according to actual needs.
- No mandatory accounts or dedicated backend initially.
- Support local preferences.
- English is the primary public language, with Brazilian Portuguese and
  Spanish supported.
- Use a shared registry and future global ecosystem search.
- Combine human-authored explanations with generated or verified metadata
  and compiled examples.
- Prepare structured documentation for AI consumers, with potential future
  skills and MCP integration.

Current: single `apps/showcase` application. Preserve the current Showcase
throughout migration. Retire it only after its responsibilities have been
absorbed.
