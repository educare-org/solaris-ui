---
name: solaris-simplification
description: Solaris adaptation of Ponytail simplification philosophy (Full default). Use before proposing or writing Solaris code, and during Phase 01 to identify simplification opportunities without editing production.
---

# Solaris Simplification (adapted from Ponytail)

Attribution: adapted from `ponytail` by DietrichGebert, MIT License (Copyright (c) 2026 DietrichGebert). Upstream revision consulted 2026-12-01: `skills/ponytail/SKILL.md` at `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10` (main, 2026-11-22). Full is the default behavior; Ultra only on explicit maintainer request. No plugin, hooks, or runtime dependencies installed; no dedicated subagents.

Solaris normative docs take precedence over this skill on any conflict. Local decision D-PON-001 governs this adaptation.

## Before proposing or writing code

1. Does the implementation need to exist? Skip unrequested features, options, flexibility.
2. Is there an equivalent already in Solaris? Reuse it the way surrounding code does.
3. Is there a compatible native platform feature? Prefer it unless Solaris owns the pattern.
4. Is there an installed dependency that already solves it? Never add a dependency for trivial work.
5. Choose the smallest complete, readable, sustainable implementation.
6. Preserve required validation.

Apply KISS, YAGNI, DRY with judgment.

## Reuse during redesign

Reuse existing infrastructure, not obsolete visual compositions.

Simplification reduces accidental complexity — duplicated logic, speculative
abstractions, redundant wrappers, orphan timers — never the visual
sophistication the product requires. During a redesign, reusing
infrastructure (tokens, mixins, keyframes, guards, test harnesses) is
expected; preserving the previous composition is not. Replacing a rejected
layout, lane, or control arrangement with a better one that consumes the
same infrastructure is simplification, not duplication. Judging whether the
visual result is good enough belongs to the Design Reviewer and the
maintainer under the design-first workflow
(`docs/engineering/ai-development-rules.md`); this skill never substitutes
that verdict.

## Avoid

- Speculative abstractions, redundant wrappers, duplicated state.
- Unnecessary signals/effects, unproven properties, premature generalization.
- Dependencies for trivial problems, artificial function fragmentation, narrative comments.

## Preserve (never trade away)

MUST preserve essential complexity: folder/API contracts, public APIs, security, accessibility (keyboard, focus, ARIA, reduced motion), SSR/hydration, i18n (pt-BR + en-US + es-419), behavior, visual quality, tests/invariants, approved architectural extensibility.

Known essential complexity (non-exhaustive): chart transition machine, Select and Segmented Control behavior, structural icon registry, overlay management, theme configuration contracts, form validation, error handling, focus management.

## Modes

Full is the Solaris default. Ultra only when the maintainer expressly requests it.

- **Full (default):** smallest complete change that preserves all Solaris invariants (§ Preserve below). Question scope, reuse, and necessity; never cut validation, error handling, security, accessibility, or required tests.
- **Ultra (on-request only):** Full plus proactive challenge of the request itself before building. NEVER grants: breaking changes, removal of approved features, weakened tests, threshold changes, permission changes, or reduced accessibility.

Mode text in upstream (`/ponytail lite|full|ultra|off`) is not installed here; level is selected by task scope and maintainer instruction.

## Solaris comment rule

Never introduce `shortcut:` comments — they violate the Solaris `// Exception:`-only comment policy. Record accepted limits in the component doc or decision log instead.

## Verification

Every simplification MUST preserve the relevant invariants. For behavior-changing simplifications: state the problem, choose the minimum sufficient solution, preserve contracts, run proportional validation, and demonstrate absence of relevant regressions. Line count is an auxiliary signal, never an approval criterion. Never game SonarQube metrics (IDE-only).

## Phase 01 usage (read-only)

For each relevant opportunity record: file + excerpt, problem, evidence, rationale, proposed solution, expected impact, regression risk, recommended phase. Also record complexity that is necessary and must be preserved. Line count is an auxiliary signal, never an approval criterion. Never remove public features without approval. Never game SonarQube metrics.
