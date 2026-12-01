---
name: solaris-continuity
description: File-based continuity protocol for Solaris long tasks across OpenCode sessions. Use when starting, checkpointing, handing off, resuming, or closing a phased task.
---

# Solaris Continuity

Always-on procedure for phased Solaris work. File state wins over chat history.

Provenance: original Solaris skill (no upstream). Compatible with OpenCode 2.4.x skill discovery (`SKILL.md` + `description` frontmatter, project scope `.opencode/skills`). Local decision D-CONT-001 governs this protocol; D-GIT-001 governs all Git writes.

## Startup (new or resumed session)

1. Read `AGENTS.md` and applicable normative docs (canonical order in `docs/overview/start-here.md`).
2. Read `docs/planning/solaris-2.0/MASTER_PLAN.md` and `docs/planning/solaris-2.0/DECISIONS.md`.
3. Read `docs/planning/solaris-2.0/phase-0X/PHASE_SPEC.md` in full — the contract, never a summary.
4. Read `docs/planning/solaris-2.0/phase-0X/STATE.md` for the next action.
5. Verify `git branch --show-current`, `git rev-parse --short HEAD`, `git status`, worktree list.
6. Check listed evidence files exist before continuing.
7. Resume at `STATE.md` next action. Do not repeat evidenced work. Do not treat test results from another revision as valid.

If workspace diverges from `STATE.md`, reconcile evidence first. Never `reset`, `stash`, or destructive `checkout`.

## During work

- Update `STATE.md` after each work packet, decision, blocker, or handoff trigger.
- Log decisions in `DECISIONS.md` with ID, status (APPROVED/PROPOSED/REJECTED/SUPERSEDED/IMPLEMENTATION), date, rationale, authorizer, affected contracts.
- Keep `STATE.md` concise: pointers to `artifacts/`, never full logs or source.
- Checkpoints before context exhaustion — do not rely on compaction to preserve instructions.

## Handoff (session end)

1. Finalize or record exact state of in-flight work.
2. Update `STATE.md` (packets, evidence paths, running processes, next action, unvalidated items).
3. Record new decisions in `DECISIONS.md`.
4. Output only a short resume pointer referencing the persisted files — never regenerate the full phase prompt.

## Phase close

- Verify all `PHASE_SPEC.md` §17-equivalent acceptance items or mark impact of missing evidence.
- Update `STATE.md` + `DECISIONS.md` before reporting.
- Wait for human approval before opening the next phase. No auto commit/push/merge.
- Git-write operations (`add`, `commit`, `amend`, `merge`, `rebase`, `tag`, `push`, publish) always need explicit, specific human authorization; approvals never cascade and prior authorizations are never reused. Source of truth: `docs/workflow-and-release/branching-and-commits.md` (§ Human validation), recorded in `D-GIT-001`.

## Validation

An independent session must demonstrate it can identify: active phase, authorized scope, edit restrictions, language policy, quality thresholds, completed tasks, pending decisions, next action — citing concrete file references. Otherwise record `NOT RUN` plus a short maintainer validation procedure.
