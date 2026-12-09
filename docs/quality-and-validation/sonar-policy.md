# Solaris UI — Sonar Policy

## Repository integration

Local analysis is configured in `sonar-project.properties` (single `solaris-ui`
project covering `packages/angular/src` and `apps/showcase/src`) and executed
via `pnpm sonar:scan` (`tools/scripts/sonar-scan.mjs`). Coverage is imported
from the pipeline-produced `coverage/packages/angular/lcov.info`; SonarQube
imports coverage, it does not measure it, so run `pnpm test:coverage` before
scanning for coverage-aware results.

IDE analysis is not evidence of a server-side gate result.

A Sonar gate without a configured project and a scanner result for the
revision under review is **UNVERIFIED**, never passed. ESLint, Stylelint,
the existing checkers, tests, and build controls remain in place.

## Recurring use

Run SonarQube at integration checkpoints (before merge of a coherent delivery,
and when preparing a release), not after every trivial change. Coverage is
regenerated with the existing pipeline first — a valid LCOV is required,
never optional:

```bash
pnpm test:coverage
pnpm sonar:scan
```

`pnpm sonar:scan` fails when `coverage/packages/angular/lcov.info` is
missing, empty, or contains no LCOV `SF:` records. An analysis without
imported coverage never counts as an integration gate.

The scan requires `SONAR_TOKEN` (project token, exported in the environment)
and a reachable server (`SONAR_HOST_URL`, default `http://localhost:9002`
served by `docker-compose.sonar.yml`; starting containers needs explicit
owner authorization). `pnpm verify` never depends on server availability.

The local server is started reproducibly from a fresh session — no prior
export needed — with the credentials file passed explicitly for
Compose-level `${VAR}` interpolation (the `env_file:` entries feed the
containers at runtime only, never the interpolation step):

```bash
docker compose --env-file .env.sonar -f docker-compose.sonar.yml up -d
```

When the server is unreachable or no token is available, the scan fails with
guidance and the revision stays **UNVERIFIED**. A missing server never counts
as a passed analysis.

## Analysis version and New Code

The scan script reads the version from `packages/angular/package.json` on
every run (root `package.json` is the fallback) and passes it as
`-Dsonar.projectVersion=`, so the analyzed version always matches the real
released library (`sonar.projectVersion` in `sonar-project.properties` is a
fallback default only). The server-side New Code definition is the
inherited default (`previous_version`): every version bump in
`packages/angular/package.json` opens a new New Code period, and gate
enforcement applies to that period.

The gate is awaited through the officially supported
`sonar.qualitygate.wait=true` mechanism (timeout 300s): the scanner polls
the processed Quality Gate result and exits non-zero on a red gate, so
`pnpm sonar:scan` doubles as the integration gate. A gate without evaluated
conditions is not a meaningful pass — after each scan, confirm via the
server's project status that the expected conditions (new violations, new
coverage, new duplication, hotspot review) were actually evaluated for the
revision under review.

## Token handling

`SONAR_TOKEN` travels exclusively via the process environment to the
authorized host: `tools/scripts/sonar-scan.mjs` forwards it as an
environment variable to the local scanner child process, never prints it,
and never interpolates it into log or error messages. The token is stored in
no versioned file (`.env.sonar` is gitignored and holds only Postgres
credentials; `.env.sonar.example` is a template with no secrets).

## Finding triage

Every finding requires technical evaluation. Distinguish:

- Confirmed defects.
- Security issues.
- Maintainability problems.
- False positives.
- Inherent complexity.
- Intentional architectural exceptions.
- Recognized technical debt.

An implementation may diverge from a recommendation when a traceable
technical justification exists. Never refactor correct code solely to improve
complexity metrics. Confirmed security vulnerabilities are never dismissed as
stylistic exceptions.

Handle findings with the server-side issue workflow (confirm, fix, false
positive, accepted/won't fix with justification linked to the decision).
Source-level suppressions are not used.

## Quality Gate strategy

- Keep the default Sonar way gate (or its New Code conditions) as the
  reference; never change shared gates or remote policies without
  authorization.
- Gate enforcement focuses on New Code: new confirmed defects, new
  vulnerabilities, and new Security Hotspots block integration.
- Historical overall-code debt is reduced incrementally and never blocks a
  delivery on its own; it must not be used to hide confirmed security issues.
- Vitest thresholds and SonarQube coverage are independent measurements with
  different methodologies; one never replaces the other.

## Modularization

Keep a single `solaris-ui` project while the repository ships one package.
Create per-package SonarQube projects only when the target modularization
produces real published units; never pre-create projects for candidate
packages.

## Baseline

The first server-side baseline was established against a local SonarQube
Community Build (pinned image in `docker-compose.sonar.yml`) via
`pnpm sonar:scan`. Indicators are reviewed at integration checkpoints and
are not stored in this repository; `pnpm verify` and its underlying
checkers remain the primary quality evidence.

## What is NOT authorized by this document

- Creating SonarCloud projects or changing organization settings.
- Changing Quality Gates, Quality Profiles, thresholds, or exclusions.
- Adding scanner steps, tokens, or secrets to the repository or CI.
- `NOSONAR` markers, rule suppressions, or threshold changes.
