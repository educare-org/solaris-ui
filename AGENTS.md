# Solaris UI — Agent Guide

## What is Solaris?

Solaris is an institutional Angular UI framework for critical products.
It is strict for maintainers and simple for consumers.
Every component ships with tests, accessibility, documentation, and a stable public API.

**Stack:** Angular 22+, standalone components, signals, SCSS + CSS custom properties, Vitest, Playwright, Storybook.

## Language policy

- Maintainer communication (plans, reports, reviews, questions, approval requests) is in Brazilian Portuguese (pt-BR).
- Permanent repository artifacts stay in English: documentation, code identifiers, branch names, file names, commits, Changesets.
- Product i18n contracts are unchanged: every dictionary and showcase page ships `pt-BR` + `en-US` + `es-419`; English proper nouns and market terms stay untranslated.

## Quick start

```bash
pnpm install
pnpm test            # unit + component tests
pnpm storybook       # open Storybook
pnpm nx e2e showcase-e2e -- --project=chromium
```

## Continuity protocol (mandatory for long tasks)

For any multi-session or phased task, follow `.opencode/skills/solaris-continuity/SKILL.md`: contract in `docs/planning/solaris-2.0/phase-0X/PHASE_SPEC.md`, state in `STATE.md`, decisions in `DECISIONS.md`. File state wins over chat history.

## Agent skills (load contextually, never all at once)

- `solaris-continuity` — startup, checkpoints, handoff, resume, phase close.
- `solaris-simplification` — before proposing or writing code (Full default; Ultra only on request).
- `solaris-code-review` — independent review; grants no write access.
- `solaris-interface-guidelines` — components, layouts, forms, interaction, visual precision, performance.
- `solaris-motion` — transitions, timing, interruption, reduced motion, validation (references under `references/`).

Skills guide application; normative docs remain sovereign. Agent files declare the contextual loading points.

Start OpenCode sessions at the Solaris root so `.opencode/skills`, `.opencode/agents`, `AGENTS.md`, and `opencode.json` resolve. Prefer native skill loading via the skill tool; keep full `SKILL.md` reading as fallback when native tooling is unavailable. Distinguish structural discovery (filesystem listing) from native discovery (available skills catalog), effective loading (skill tool return), and instruction application (acting on loaded guidance).

## Before coding, read (mandatory)

Canonical reading order: `docs/overview/start-here.md` (§ Required reading order, 11 docs). Minimum coding gate before touching code:

1. `docs/architecture/architecture.md` — modular architecture, folder contract
2. `docs/standards/component-standard.md` — component API, states, file structure
3. `docs/standards/styling-and-tokens.md` — token-driven styling
4. `docs/standards/motion-standard.md` — minimal motion guards
5. `docs/standards/i18n-standard.md` — pt-BR + en-US + es-419, English names stay

Further reference (read as needed): `accessibility-standard.md`,
`showcase-content-standard.md`, `testing-strategy.md`,
`definition-of-done.md`, `ai-development-rules.md`, `engineering-principles.md`.

## Project structure

```
apps/
  showcase-e2e/             Playwright E2E tests

packages/angular/src/lib/
  components/{category}/{name}/
    component/              .ts, .html, .scss (wiring only)
    model/                  types, defaults (no Angular imports)
    functions/              pure logic, utils (no Angular imports)
    translation/            pt-BR.json, en-US.json, es-419.json
    testing/                spec files
    docs/                   component docs
    index.ts                barrel export
  services/                 theme, translation, accessibility, icon, export
  styles/                   SCSS tokens, mixins
  testing/                  testing utilities

docs/                       guides, ADRs, architecture, standards
tools/scripts/              validation, check scripts
```

Showcase pages mirror the same separation: `component/` (wiring),
`model/` (page data), `functions/` (page actions), `translation/` (triple locale).

## Non-negotiable rules

- **Standalone components only** — never create an NgModule
- **Signal inputs/outputs** — use `input()`, `output()`, `model()`, never decorators in new code. Legacy `@Input()`/`@Output()` may remain per `docs/adr/ADR-0002-signal-inputs.md`; do not mass-refactor.
- **OnPush change detection** — always
- **Separate template file** — never inline template in `.ts`
- **Separate stylesheet** — never inline styles
- **Folder contract** — `component/` wiring only (no exported types/utils); `model/` data only (no Angular value imports); `functions/` pure logic (no Angular or browser globals). Enforced by `validate-component.mjs` (purity errors block CI; drift in existing code warns until migration completes)
- **Token-driven values** — never raw values where an approved `--solaris-*` token exists (colors, typography, spacing, sizing, radii); raw `rem` is forbidden unless technically justified. See `docs/standards/styling-and-tokens.md`.
- **No CSS fallbacks** — never provide a fallback for a design token. Sass-only breakpoint variables/mixins are the explicit exception; `var()` is invalid inside `@media`/`@container` conditions.
- **No narrative comments** — only `// Exception:` comments in the canonical `// Exception: <rule> — <justification>` form (licenses, attribution, tooling directives, public contract docs, security notes). Do not mass-delete legacy comments. See `docs/engineering/ai-development-rules.md`.
- **Data attributes for variants** — `data-size`, `data-color`, `data-variant`, not CSS classes
- **ARIA required** — every interactive element must have appropriate aria attributes
- **Reduced motion required** — every transition/animation ships the doubled guard (`@media (prefers-reduced-motion: reduce)` + `:host-context([data-reduced-motion='true'])`); motion is never the only state channel; no flashing loops. Anything beyond the MUST guards follows `docs/standards/motion-standard.md` guidance and must be documented in the component doc — nothing is unconstrained.
- **Triple locale required** — every dictionary and showcase page ships `pt-BR` + `en-US` + `es-419`. Values identical to `en-US` are allowed only within the 30-character rule plus scoped exceptions in `tools/config/translation-rules.json` (see `docs/standards/i18n-standard.md`). `ariaLabel` must also accept `ariaLabelKey`; the icon `ariaLabelKey` gap is tracked in `docs/guides/icons.md`.
- **English only** — branch names, docs, file names, and code identifiers are always in English
- **Spec + docs + changeset required** — never create a component without all three
- **No autonomous commits** — never commit, push, or publish without explicit human validation for each action. Local branches, scoped development, tests, builds, checkers, evidence, and commit proposals/messages are authorized; `git add`, `commit`, `amend`, `merge`, `rebase`, `tag`, `push`, and publishing always require specific human authorization. Approvals do not cascade (implementation ≠ commit, tests ≠ commit, commit ≠ merge), checkpoints never authorize commits, and earlier authorizations are never reused. See `docs/workflow-and-release/branching-and-commits.md` (§ Human validation) and `docs/planning/solaris-2.0/DECISIONS.md` (`D-GIT-001`).
- **Cross-platform commands** — never bash-only or PowerShell-only syntax in scripts
- **Commit standard** — Conventional Commits enforced by commitlint. Types: `feature`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. Use `feature`, never `feat`. Subject in lowercase or camelCase for API names (e.g. `feature(schematics): add provideSolaris setup`). GitFlow adapted: `main` / `develop` / `feature/*` / `fix/*` / `release/*` / `hotfix/*`; PRs target `develop` (release/hotfix target `main` plus back-merge/sync). See `docs/workflow-and-release/branching-and-commits.md`.

## Reference

| Command                    | Description                          |
| -------------------------- | ------------------------------------ |
| `pnpm test`                | Run all unit tests                   |
| `pnpm test:watch`          | Watch mode                           |
| `pnpm test:coverage`       | With coverage report                 |
| `pnpm nx e2e showcase-e2e` | Run E2E tests                        |
| `pnpm storybook`           | Start Storybook                      |
| `pnpm build-storybook`     | Build Storybook static               |
| `pnpm check`               | Static checks (lint, tokens, deps)   |
| `pnpm verify`              | Full pipeline (check + test + build) |

| Doc                    | Location                                            |
| ---------------------- | --------------------------------------------------- |
| Component Standard     | `docs/standards/component-standard.md`              |
| Motion Standard        | `docs/standards/motion-standard.md`                 |
| I18n Standard          | `docs/standards/i18n-standard.md`                   |
| Showcase Standard      | `docs/standards/showcase-content-standard.md`       |
| Creating a Component   | `docs/guides/creating-a-component.md`               |
| Theme Customization    | `docs/guides/theme-customization.md`                |
| Icon System            | `docs/guides/icons.md`                              |
| Architecture           | `docs/architecture/architecture.md`                 |
| Engineering Principles | `docs/engineering/engineering-principles.md`        |
| Styling & Tokens       | `docs/standards/styling-and-tokens.md`              |
| Accessibility          | `docs/standards/accessibility-standard.md`          |
| Testing Strategy       | `docs/quality-and-validation/testing-strategy.md`   |
| Definition of Done     | `docs/quality-and-validation/definition-of-done.md` |
| AI Dev Rules           | `docs/engineering/ai-development-rules.md`          |
| ADRs                   | `docs/adr/ADR-0001-standalone-components.md`        |
