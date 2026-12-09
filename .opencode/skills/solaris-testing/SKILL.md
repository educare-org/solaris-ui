---
name: Solaris Testing
description: Plan and implement meaningful Solaris tests proportionate to risk without weakening assertions.
---

# Solaris Testing

Use this skill when creating or maintaining tests within explicitly authorized scope.

## Workflow

1. Confirm the required test set for the component kind. See `docs/quality-and-validation/testing-strategy.md` and `docs/quality-and-validation/definition-of-done.md`.
2. Cover: rendering, inputs and outputs, signals, states, content projection, theme and i18n behavior; keyboard and focus behavior for interactive components; `ControlValueAccessor` and Reactive Forms for form controls; harnesses where applicable; SSR and hydration matrix where applicable.
3. Follow execution tiers: single test, then component scope with `--coverage=false`, then the full system suite (`pnpm test` plus `pnpm check`) before merge. The SSR and hydration matrix always runs full.
4. Write behavioral assertions. Coverage without meaningful assertions is rejected.

## Evaluation

- Every public component has component, state, and accessibility tests.
- Thresholds hold on full runs: statements 85%, branches 83%, functions 85%, lines 85%.
- No OS-specific commands in general-purpose scripts. See `docs/quality-and-validation/cross-platform-commands.md`.

## Never

- Modify production code from test work.
- Weaken assertions, lower thresholds silently, or manipulate coverage.
- Alter intended behavior to make tests pass.
