---
name: solaris-simplification
description: Solaris adaptation of Ponytail simplification philosophy (Full default). Use before proposing or writing Solaris code, and during Phase 01 to identify simplification opportunities without editing production.
---

# Solaris Simplification (adapted from Ponytail)

Attribution: adapted from `ponytail` by DietrichGebert, MIT License (Copyright (c) 2026 DietrichGebert). Upstream revision consulted 2026-12-01: `skills/ponytail/SKILL.md` (Full as default behavior; Ultra only on explicit audit request). No plugin installed, no runtime dependencies, no dedicated subagents.

Solaris normative docs take precedence over this skill on any conflict.

## Before proposing or writing code

1. Does the implementation need to exist? Skip unrequested features, options, flexibility.
2. Is there an equivalent already in Solaris? Reuse it the way surrounding code does.
3. Is there a compatible native platform feature? Prefer it unless Solaris owns the pattern.
4. Is there an installed dependency that already solves it? Never add a dependency for trivial work.
5. Choose the smallest complete, readable, sustainable implementation.
6. Preserve required validation.

Apply KISS, YAGNI, DRY with judgment.

## Avoid

- Speculative abstractions, redundant wrappers, duplicated state.
- Unnecessary signals/effects, unproven properties, premature generalization.
- Dependencies for trivial problems, artificial function fragmentation, narrative comments.

## Preserve (never trade away)

Folder/API contracts, public APIs, security, accessibility, SSR/hydration, i18n (pt-BR + en-US + es-419), behavior, visual quality, tests/invariants, approved architectural extensibility.

## Solaris comment rule

Never introduce `shortcut:` comments — they violate the Solaris `// Exception:`-only comment policy. Record accepted limits in the component doc or decision log instead.

## Phase 01 usage (read-only)

For each relevant opportunity record: file + excerpt, problem, evidence, rationale, proposed solution, expected impact, regression risk, recommended phase. Also record complexity that is necessary and must be preserved. Line count is an auxiliary signal, never an approval criterion. Never remove public features without approval. Never game SonarQube metrics.
