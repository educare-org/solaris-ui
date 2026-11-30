# Solaris UI — Sonar Policy

## Current state (verified 2026-11-30, read-only inspection)

Static analysis runs **only inside the maintainer IDE**:

- SonarLint for IntelliJ (plugin 13.1.0, IntelliJ 2026.2 profile).
- One SonarCloud connection configured (`https://sonarcloud.io`, organization `preventsenior`).
- **No project binding for this repository**: no `.sonarlint/` directory, no `.idea/sonarlint.xml`, no binding storage, no binding entries in IDE options.
- **Zero Sonar references in the repository**: no scanner configuration, no `sonar-project.properties`, no CI step, no Quality Profile, no Quality Gate, no new-code definition, no coverage import.

Consequence: there is **no server-side quality gate** for `solaris-ui`. Any gate status reported without a bound SonarCloud project and a scanner run is **UNVERIFIED**, never passed.

Local-only deviations (maintainer IDE preferences, not repository policy): a set of Web rules is deactivated locally in SonarLint global settings. Repository rules (ESLint, Stylelint, checkers) remain the enforcement source of truth.

## What is NOT authorized by this document

- Creating SonarCloud projects or changing organization settings.
- Changing Quality Gates, Quality Profiles, thresholds, or exclusions.
- Adding scanner steps, tokens, or secrets to the repository or CI.
- `NOSONAR` markers, rule suppressions, or threshold changes.

## Server integration proposal (requires explicit approval)

If server-side gating is wanted later, each item needs a separate human decision; none is approved here:

1. Create (or designate) the SonarCloud project and confirm the project key and organization with whoever administers `preventsenior`.
2. Provision scan credentials as CI secrets (least privilege). Never commit tokens.
3. Wire the scanner (SonarScanner step on `verify` or a dedicated workflow), importing the existing `lcov.info` report.
4. Define the Quality Gate, Quality Profile, and new-code definition in SonarCloud; record them here with revision/date.
5. Bind the local project in SonarLint connected mode so IDE findings match the server profile.
6. Actual coverage must be non-zero first (see baseline blocker B-06: v8 remap failure under the current executor). A gate over 0% coverage fails honestly and blocks merges — fix collection before enforcing.

Until all six are done and evidenced against a real revision, merge readiness keeps being decided by `pnpm verify`, the checkers, and human review — not by Sonar.
