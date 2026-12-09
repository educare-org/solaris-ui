---
name: solaris-development
description: Implement an authorized Solaris task following architecture, standards, and validation tiers.
---

# Solaris Development

Use this skill when implementing an explicitly authorized Solaris task.

## Workflow

1. Confirm the authorized scope, branch strategy, acceptance criteria, and required validation before touching code.
2. Read the applicable authority docs only:
   - Product and direction: `docs/product/vision.md`, `docs/product/art-direction.md`.
   - Current contracts: `docs/architecture/architecture.md`, `docs/standards/component-standard.md`, `docs/standards/directive-standard.md`, `docs/standards/service-standard.md` as applicable.
   - Target constraints: `docs/architecture/target-architecture.md` to avoid presenting the target as implemented.
   - Engineering rules: `docs/engineering/engineering-principles.md`, `docs/engineering/ai-development-rules.md`, `docs/engineering/security-baseline.md`.
3. Investigate the affected component or domain. Follow the required folder shape (`component/`, `model/`, `functions/`, `translation/`, `testing/`, `docs/`) and folder import contract. This organization remains mandatory until an explicitly authorized migration. The target direction allows structures proportionate to complexity, but that permission applies only after migration is authorized and must not be treated as current authorization to deviate.
4. Implement with explicit, small, typed APIs; token-driven styling via `data-*` attributes; SSR-safe browser access; and i18n dictionaries for user-facing text.
5. Coordinate specialists proportionally to risk; do not chain every reviewer on every change.

## Checks

- Scoped tests during development (`pnpm test:scope` with `--coverage=false`).
- Full `pnpm verify` (covering check, test including the SSR/hydration matrix, and build) before merge, or an explicitly authorized technically equivalent alternative.
- `git diff --check` clean; no unrelated files modified.

## Never

- Change architecture, public APIs, or visual identity without approval.
- Bypass accessibility or security rules.
- Commit, merge, push, or publish without explicit owner authorization for that action.
