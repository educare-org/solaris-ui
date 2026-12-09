---
name: solaris-code-review
description: Review a Solaris change for correctness, simplicity, and regressions using severity-ordered findings.
---

# Solaris Code Review

Use this skill when reviewing an authorized Solaris change. Reviewers assess and recommend; they never edit implementations.

## Workflow

1. Establish scope: what was authorized, which boundary or contract is touched.
2. Check correctness first: behavior, states, inputs and outputs, forms integration, SSR safety, error paths.
3. Check simplicity: clear naming, explicit contracts, coherent responsibilities. Flag speculative architecture, artificial wrappers, and unnecessary indirection.
4. Check regressions: public API diff, token usage, translations, accessibility, keyboard behavior, showcase coverage.
5. Verify engineering rules: no unjustified `any`, no unsafe non-null assertions, no raw style values, no hardcoded user-facing text, no direct DOM or browser globals, no undocumented public APIs. See `docs/engineering/engineering-principles.md`.

## Evaluation

- Report findings in severity order with file and line references.
- Distinguish confirmed defects from risks and preferences.
- Never recommend changes solely to satisfy arbitrary metrics. Intentional complexity backed by technical justification stands.
- Identifying a problem does not authorize correcting it.

## Never

- Edit implementation files during review.
- Approve visual changes without rendered evidence.
- Grant artistic approval (Product Owner only).
