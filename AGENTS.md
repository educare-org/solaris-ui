# Solaris UI — Agent Instructions

Solaris UI is an Angular-first UI ecosystem. Strict for maintainers, simple for consumers.

## Language

- Operational communication (questions, reports, reviews): Brazilian Portuguese.
- Permanent artifacts (code, docs, commits, Changesets, agent and skill definitions): English.
- Product localization contracts (`pt-BR`, `en-US`, `es-419`) are unaffected.

## Authority and discovery

Read only the documents applicable to the authorized task.

| Concern              | Authority                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| Product direction    | `docs/product/vision.md`, `docs/product/art-direction.md`                                              |
| Roadmap and debt     | `docs/product/roadmap.md`                                                                              |
| Current architecture | `docs/architecture/architecture.md`                                                                    |
| Target direction     | `docs/architecture/target-architecture.md`                                                             |
| Public contracts     | `docs/architecture/public-api-policy.md`                                                               |
| Consumer setup       | `docs/architecture/consumer-setup-policy.md`                                                           |
| Operating model      | `docs/engineering/operating-model.md`                                                                  |
| Engineering rules    | `docs/engineering/engineering-principles.md`                                                           |
| AI rules             | `docs/engineering/ai-development-rules.md`                                                             |
| Security baseline    | `docs/engineering/security-baseline.md`                                                                |
| Dependencies         | `docs/engineering/dependency-policy.md`                                                                |
| Implementation rules | `docs/standards/*` (component, directive, service, styling, motion, accessibility, i18n, forms)        |
| Quality gates        | `docs/quality-and-validation/testing-strategy.md`, `docs/quality-and-validation/definition-of-done.md` |
| Sonar status         | `docs/quality-and-validation/sonar-policy.md`                                                          |
| Git and releases     | `docs/workflow-and-release/branching-and-commits.md`, `docs/workflow-and-release/release.md`           |
| Brand assets         | `DESIGN.md` (canonical, byte-for-byte preservation)                                                    |

Current implementation contracts win over target direction. The target architecture is an approved direction, not authorization to implement it. Candidate details are not finalized contracts. Unresolved items stay unresolved until the owner decides.

## Agents

- `solaris-lead-developer` (primary): investigates and implements authorized tasks, takes ordinary technical decisions within scope, coordinates specialists, runs relevant validation, reports real results.
- `solaris-architecture-reviewer` (read-only subagent): boundaries, contracts, modularity, unnecessary abstraction.
- `solaris-code-reviewer` (read-only subagent): correctness, simplicity, regressions.
- `solaris-test-engineer` (subagent, tests only): creates and modifies `*.spec.ts` and `testing/` within authorized scope. Never modifies production code.
- `solaris-security-reviewer` (read-only subagent): trust boundaries, sanitization, external input, dependencies.
- `solaris-design-reviewer` (read-only subagent): rendered interfaces against the approved artistic direction. Cannot grant artistic approval.

Coordinate specialists proportionally to risk and complexity. There is no mandatory reviewer chain. Identifying a problem never authorizes its correction. Reviewers assess and recommend; they do not edit implementations.

Permission configuration and model routing are defined in `opencode.json` and `.opencode/agents/*.md`. Agent-level restrictions declared in `.opencode/agents/*.md` are immediate best-effort controls, not a complete isolation boundary.

## Authorization limits

- Execute only explicitly authorized work. Investigation approval is not modification approval.
- Do not unilaterally change architecture, public APIs, or visual identity.
- Preserve unrelated work. Never reset, overwrite, or discard user changes without explicit owner authorization.
- Local git-write operations (`add`, `commit`, `amend`, `merge`, `rebase`, `tag`, `push`, publishing) each require explicit, specific owner authorization.
- Explicit owner authorization and actual tool permissions are separate requirements. A configured `allow` never replaces the need for owner authorization.
- Final artistic approval belongs exclusively to the Product Owner (human). AI reviewers cannot grant it.
- Final integration and publication authorization belongs to the Product Owner.

## Quality and simplicity

Favor simplicity, clear naming, explicit contracts, coherent responsibilities, necessary abstractions, meaningful tests, and appropriate composition. Avoid speculative architecture, artificial wrappers, unnecessary indirection, excessive defensive code, and generic abstractions without demonstrated benefit. Preserve sophisticated implementations when complexity is inherent to the required behavior. Never refactor correct code solely to improve metrics.

Code communicates through naming, types, structure, and explicit contracts. Comments are reserved for indispensable non-obvious information (security exceptions, external protocol constraints, browser workarounds, non-obvious invariants, essential public API metadata, required licensing notices). The canonical `// Exception:` form in `docs/engineering/engineering-principles.md` remains enforced. No repository-wide comment cleanup.

## Validation

- Scoped verification during development; comprehensive checks at integration boundaries.
- Before merge: full `pnpm verify` (covering check, test including the SSR and hydration matrix, and build), or an explicitly authorized technically equivalent alternative. Scoped runs use `--coverage=false`.
- Required: TypeScript, ESLint, Prettier, Vitest, Playwright where applicable, CDK Harnesses where applicable, SSR and hydration checks where applicable, accessibility validation, size-limit, Changesets, dependency and vulnerability checks.
- Never weaken assertions, manipulate coverage, or lower thresholds silently.
- `git diff --check` must pass. No unrelated files modified.
- Report real command results. Never claim unexecuted checks.

## Git

Adapted GitFlow with Conventional Commits. Work on short-lived branches from `develop` via PR. `main` and `develop` stay releasable and integrable. Hooks help; CI decides.
