# Solaris UI — Operational Roadmap

Status: approved outcome-oriented roadmap. This document is not a phase
contract. It establishes order and entry criteria without deadlines or
mandatory artifact lists.

For current implementation contracts, see `docs/overview/start-here.md`
and `docs/architecture/architecture.md`.

## 1. Current baseline snapshot

Dated snapshot, not permanent architectural requirements:

- `develop` and `origin/develop`: `497dcd43`.
- RTE security correction S01: completed and approved.
- Existing `pnpm verify` baseline: approved PASS at the time of capture.
- Statements: approximately 90.1%.
- Branches: 83.05%, minimum 83%.
- Functions: 92.85%, minimum 85%.
- Lines: 92.49%, minimum 85%.
- FESM bundle: 402.43 kB Brotli, maximum 420 kB.

Configured thresholds in `docs/quality-and-validation/testing-strategy.md`
and `.size-limit.json` remain authoritative. Treat the percentages and
bundle size above as historical observations.

## 2. Known technical debt

Concise record. These items are not newly authorized implementation
requests. Do not repeat completed audits or attempt resolution during
documentation tasks.

- Global branch coverage remains close to its minimum.
- Residual DOMPurify weight in consumers not using RTE.
- Previously reported orphaned Shiki grammar chunks.
- Deferred rich HTML rendering during RTE SSR.
- Strict Trusted Types compatibility limitations in RTE.
- Incomplete cross-browser and operating-system clipboard validation.
- Existing complex component responsibility concentration.

## 3. Engineering bootstrap sequence

Immediate order:

1. Product and Architecture Documentation (this task).
2. OpenCode Agents and Skills.
3. Permissions and Model Routing.
4. SonarQube and Quality Integration.
5. Bootstrap Integration.

Do not begin subsequent bootstrap tasks during the documentation task.

## 4. Design Lab

Begin the Solaris Design Lab immediately after bootstrap integration.

- The Design Lab is a temporary isolated Angular laboratory within the
  monorepo, not a fourth permanent public application.
- Do not require the entire modularization, CLI, registry, or public
  platform before visual experimentation.

### Entry point

Begin with a Foundations Prototype.

Initial reference interfaces:

- Settings.
- Workspace.

Initial pilot components:

- Button.
- Form Field.
- Input.
- Select.
- Checkbox.
- Switch.
- Segmented Control.
- Card.

Reduced candidate icon collection:

Search, Home, Settings, User, Bell, Folder, Calendar, Heart, Shield, Lock,
Download, Plus, Check, X, Chevron Down, Arrow Right, Trash, File Text.

The collection does not require every icon variant.

### Validation scope

- Actual typography.
- Colors.
- Geometry.
- Density.
- Component composition.
- Interaction states.
- Motion.
- Appearance modes.
- Accessibility.
- Keyboard navigation.
- Responsive and touch behavior.
- Preset customization.
- Relevant technical and performance characteristics.

Compare existing and proposed implementations side by side.

### Acceptance

Rejection criteria:

- Critical security defects.
- Serious accessibility failures.
- Material regressions.
- Violations of approved contracts.

Human artistic approval is mandatory. AI reviewers cannot grant final
artistic approval.

Integrate approved implementations incrementally and avoid unnecessarily
recreating validated work.

Future reference interfaces may include Financial Dashboard and Creative
Studio. Expand into subsequent component groups and progressively deliver
ecosystem capabilities.
