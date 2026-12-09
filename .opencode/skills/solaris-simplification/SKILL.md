---
name: solaris-simplification
description: Simplify a Solaris implementation without removing behavior, weakening contracts, or harming UX.
---

# Solaris Simplification

Use this skill when asked to simplify an implementation within authorized scope.

## Principles

Simplification removes accidental complexity. It never removes behavior, degrades UX, or weakens contracts.

- Favor: simplicity, clear naming, explicit contracts, coherent responsibilities, necessary abstractions, meaningful tests, appropriate composition.
- Avoid: speculative architecture, artificial wrappers, unnecessary indirection, excessive defensive code, generic abstractions without demonstrated benefit, refactoring solely to improve metrics.
- Preserve sophisticated implementations when complexity is inherent to the required behavior (for example, overlay positioning, interruption handling, or hydration bookkeeping).

## Workflow

1. Confirm the authorized scope. Simplification outside scope is out of scope.
2. Identify the smallest coherent responsibility. Prefer native HTML semantics, existing CDK infrastructure, and shared behavior over duplicated implementations.
3. Remove only what has no demonstrated benefit. Keep public APIs, accessibility, i18n, SSR behavior, and tested states intact.
4. Verify no contract drift: public API diff, token usage, translation dictionaries, and showcase coverage unchanged unless explicitly authorized.

## Checks

- Scoped tests for the touched component pass.
- `git diff --check` clean.
- No metric-driven refactoring: do not reshape correct code to satisfy complexity scores. See `docs/engineering/operating-model.md` and `docs/quality-and-validation/sonar-policy.md`.

## Never

- Strip features, states, accessibility, or security handling in the name of simplicity.
- Rename public tokens or APIs silently (breaking change for consumers such as Cohort).
- Perform repository-wide cleanup without explicit authorization.
