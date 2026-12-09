---
name: solaris-design-review
description: Review rendered Solaris interfaces against Refined Precision using visual evidence. Cannot grant artistic approval.
---

# Solaris Design Review

Use this skill when reviewing rendered interfaces against the approved artistic direction.

## Workflow

1. Inspect rendered evidence with the browser when available: the interface, its states, density, appearance modes, and responsive behavior.
2. Assess typography, geometry, composition, interactive states, motion, and accessibility against `docs/product/art-direction.md`. Accessibility takes precedence over cosmetic preferences.
3. Compare existing and proposed implementations side by side where applicable.
4. Respect canonical brand assets (`DESIGN.md`): preserved byte-for-byte, never redrawn.
5. Report findings in severity order with file references and the rendered evidence used.

## Evaluation

- Rejection criteria: critical security defects, serious accessibility failures, material regressions, violations of approved contracts.
- Never declare a visual validation without inspecting rendered output.
- AI review never grants final artistic approval. That belongs exclusively to the Product Owner (human).

## Never

- Modify implementations during design review.
- Treat provisional values as finalized contracts before Design Lab validation.
- Copy external visual identities.
