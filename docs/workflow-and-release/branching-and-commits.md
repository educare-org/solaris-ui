# Solaris UI — Branching and Commits

## Branching model

Solaris uses adapted GitFlow (approved in the Master Plan 2.0): `main` holds stable history, `develop` integrates approved changes, and work happens on short-lived branches merged via PRs.

| Branch      | Base      | Integration target                                                |
| ----------- | --------- | ----------------------------------------------------------------- |
| `main`      | stable    | approved `release/*` and `hotfix/*` only                          |
| `develop`   | `main`    | approved `feature/*` and `fix/*` via PR                           |
| `feature/*` | `develop` | PR to `develop`                                                   |
| `fix/*`     | `develop` | PR to `develop`                                                   |
| `release/*` | `develop` | stabilize; approved PR to `main`, back-merge to `develop`         |
| `hotfix/*`  | `main`    | approved PR to `main`, sync to `develop` (and active `release/*`) |

`main` and `develop` are protected and must always be releasable/integrable. Never reset, stash, overwrite or discard user changes. Branch creation or switching with uncommitted work requires explicit human approval first.

## Main branch

```txt
main
```

The `main` branch must always be releasable.

## Branch naming

Branch names and all documentation are in English. Never use another
language for branch names, file names, code identifiers, or docs.

Examples:

```txt
feature/actions-button
feature/forms-input
fix/dialog-focus-trap
docs/testing-strategy
chore/repo-setup
```

## Commit standard

Solaris uses Conventional Commits with `feature` as the type for new functionality
(enforced by `commitlint`).

## Commit examples

```txt
feature(actions-button): add loading state
fix(forms-input): correct aria-describedby
docs(architecture): document boundary rules
test(navigation-tabs): add keyboard coverage
chore(repo): configure workspace validation
```

## Pull requests

PRs are required.

Working alone does not lower the quality bar.

## Human validation

AI must never commit, push, or publish on its own. Every commit, push, and
release requires explicit human validation first. Prepare the changes and
stop — the human runs the commit command.

Local git-write operations (`add`, `commit`, `amend`, `merge`, `rebase`,
`tag`, `push`, publishing) always require explicit, specific human
authorization — even when implementation, tests, or a previous task were
approved:

- Creating local branches and developing within the approved scope: authorized.
- Running tests, builds, checkers, and producing evidence: authorized.
- Proposing commits and their messages: authorized.
- Approval of an implementation is not approval of a commit.
- Approval of tests is not approval of a commit.
- Approval of a commit is not approval of a merge.
- Continuity checkpoints never authorize commits.
- Earlier authorizations must not be reused for later phases or tasks.

See `docs/planning/solaris-2.0/DECISIONS.md` (`D-GIT-001`) for the permanent
record. The phase-03 contract is historical and unchanged by this decision.

## Local hooks

Hooks help, but CI decides.

## CI

CI is the final authority for merge readiness.
