# Solaris UI — Engineering Operating Model

Status: approved responsibilities and controls. Existing standards remain
authoritative for current work; this document assigns ownership and states
target controls without duplicating them.

## 1. Responsibilities

### Product Owner

- Strategy.
- Priorities.
- Material scope decisions.
- Final artistic approval.
- Integration and publication authorization.

### Master Planner

- Architecture.
- Technical planning.
- Independent review.

### Lead Developer

- Investigation.
- Implementation.
- Coordination.
- Ordinary technical decisions within approved scope.

### Specialists

- Architecture Reviewer.
- Code Reviewer.
- Test Engineer.
- Security Reviewer.
- Design Reviewer.

Specialist participation must be proportional to risk and complexity.

- Reviewers provide assessments and recommendations without editing
  implementations.
- The Test Engineer may modify tests within authorized scope but not
  production code.
- The Design Reviewer cannot grant final artistic approval.
- Identifying a problem does not automatically authorize its correction.

## 2. Model routing and skills

Use model routing based on complexity, risk, capabilities, availability,
and cost.

Operational profiles:

- Fast.
- Standard.
- Reasoning.
- Critical.
- Visual.

Maintain a concise collection of reusable skills. Initial candidates:

- `solaris-development`.
- `solaris-simplification`.
- `solaris-code-review`.
- `solaris-testing`.
- `solaris-design-review`.

Reuse valuable previous technical knowledge where appropriate and respect
licensing. Do not recreate the previous continuity skill.

Agent creation, skill creation, permission configuration, and model routing
implementation belong to subsequent bootstrap tasks. Nothing in this
document authorizes those implementations.

## 3. Code quality

Favor:

- Simplicity.
- Clear naming.
- Explicit contracts.
- Coherent responsibilities.
- Necessary abstractions.
- Meaningful tests.
- Appropriate composition.

Avoid:

- Speculative architecture.
- Artificial wrappers.
- Unnecessary indirection.
- Excessive defensive code.
- Generic abstractions without demonstrated benefit.
- Refactoring solely to improve metrics.

Preserve sophisticated implementations when complexity is inherent to the
required behavior.

Authoritative rule sources:
`docs/engineering/engineering-principles.md`,
`docs/standards/component-standard.md`,
`docs/standards/directive-standard.md`,
`docs/standards/service-standard.md`.

## 4. Source comments

Code should communicate through naming, types, structure, and explicit
contracts. Do not add comments that merely restate the code.

Avoid:

- Generic NOTE annotations.
- Decorative separators.
- Implementation diaries.
- Unmanaged TODO and FIXME annotations.
- Redundant JSDoc or TSDoc.
- Narrative descriptions of ordinary implementation details.
- Agent handoff notes within production code.

Reserve comments for indispensable non-obvious information:

- Security exceptions.
- External protocol constraints.
- Browser workarounds.
- Non-obvious invariants.
- Essential public API metadata.
- Required licensing notices.

Substantial explanations belong in external technical documentation.

Current enforcement allows only `// Exception: <rule> — <justification>`
comments; see `docs/engineering/engineering-principles.md` and
`docs/engineering/ai-development-rules.md`. That rule remains authoritative
until explicitly superseded. Preserve existing meaningful security
annotations and legally required comments. No repository-wide comment
cleanup is authorized by this document.

## 5. Quality controls

Preserve current engineering controls and thresholds:

- TypeScript.
- ESLint.
- Prettier.
- Vitest.
- Playwright.
- Angular CDK Harnesses.
- SSR and hydration.
- Accessibility validation.
- Size-limit.
- Changesets.
- Dependency and vulnerability checks.

Authoritative sources: `docs/quality-and-validation/testing-strategy.md`,
`docs/quality-and-validation/definition-of-done.md`,
`docs/engineering/security-baseline.md`,
`docs/engineering/dependency-policy.md`.

- Use proportionate local verification and comprehensive checks at
  appropriate integration boundaries.
- Evolve controls according to domain and criticality.
- Do not manipulate coverage metrics or weaken existing assertions.

## 6. SonarQube

SonarQube must become a recurring validation mechanism at appropriate
integration checkpoints.

Findings require technical evaluation. Distinguish:

- Confirmed defects.
- Security issues.
- Maintainability problems.
- False positives.
- Intentional architectural exceptions.
- Inherent complexity.

- Intentional decisions may diverge from SonarQube recommendations when
  technically justified and traceable.
- Do not refactor correct implementations solely to improve complexity
  metrics.
- Do not dismiss confirmed security vulnerabilities as stylistic
  exceptions.
- Prefer supported issue classification over source-level suppression
  comments.

Current state: no Sonar scanner or server-side quality gate is configured;
see `docs/quality-and-validation/sonar-policy.md`. No SonarQube
implementation or configuration is authorized by this document.

## 7. Git

Preserve adapted GitFlow and Conventional Commits. Authoritative sources:
`docs/workflow-and-release/branching-and-commits.md` and
`docs/workflow-and-release/release.md`.

- Use branches per coherent delivery.
- Every implementation request must establish branch strategy, authorized
  scope, acceptance criteria, required validation, and Git permissions.
- Commit, merge, push, and publication require explicit owner
  authorization.
- Do not permit unrelated concurrent sessions to mutate the same working
  tree without coordination.

## 8. Permissions

Allow ordinary development operations, control sensitive operations, and
block destructive operations.

Explicit owner authorization and actual tool permissions are separate
requirements. Permission and configuration implementation belongs to a
subsequent bootstrap task.
