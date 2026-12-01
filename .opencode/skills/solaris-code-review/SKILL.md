---
name: solaris-code-review
description: Solaris adaptation of Ponytail review discipline. Use to review changes for correctness, safety, scale, tests, speed, and leanness against connected code, not just the diff.
---

# Solaris Code Review (adapted from Ponytail)

Attribution: adapted from `ponytail-review` by DietrichGebert, MIT License (Copyright (c) 2026 DietrichGebert). Upstream revision consulted 2026-12-01: `skills/ponytail-review/SKILL.md`. No plugin installed, no runtime dependencies, no dedicated subagents.

Solaris normative docs take precedence over this skill on any conflict.

## Order

Correct, safe, holds under load, tested, fast, lean — in that order.

## Procedure

1. Understand first: read the diff, then callers/callees, tests, docs. Trace data in → stored → out. Grep every caller when signatures or behavior change. State the assumed load.
2. Look for: bugs (wrong result, crash, edge cases, broken callers), risk (injection, secrets, swallowed errors, wrong write order), scale (check-then-write races, per-item queries, unbounded growth, O(n^2)), missing tests for risky logic, real slowness, lean violations (dead code, unused options, speculative features, existing-helper reuse, stdlib/native alternative, YAGNI abstraction, mergeable near-copies, functions mixing unrelated jobs — split by job, never by line count).
3. Confirm before reporting: every finding needs a concrete failing case. Re-read lines. A documented Solaris exception (`// Exception:`) is a decision, not a finding, unless the load already crosses it. Propose the smallest fix; prefer deletions; no new layers/frameworks. No style taste, no vague worries.

## Output

Plain language. Start with `What this change does:` (2–3 sentences). Then grouped findings (`Must fix` / `Should fix` / `Nice to have`), numbered across groups, each with: location, what it is, problem with concrete case, smallest fix, cost of skipping. End with `Verdict:` (`Ship.` or `fix N first.`), `Lean:` line savings when applicable, `Not checked:` for uncheckable material items. Never edit production from review; Solaris Code Quality Reviewer stays read-only outside `tmp/`.
