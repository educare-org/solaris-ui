# Solaris UI — Sonar Policy

## Repository integration

The repository has no configured Sonar scanner or server-side Sonar quality
gate. IDE analysis is not evidence of a server-side gate result.

A Sonar gate without a configured project and a scanner result for the
revision under review is **UNVERIFIED**, never passed. ESLint, Stylelint,
the existing checkers, tests, and build controls remain in place.

## What is NOT authorized by this document

- Creating SonarCloud projects or changing organization settings.
- Changing Quality Gates, Quality Profiles, thresholds, or exclusions.
- Adding scanner steps, tokens, or secrets to the repository or CI.
- `NOSONAR` markers, rule suppressions, or threshold changes.
