---
'@educarehq/solaris-ui': patch
---

Fix Carbon contrast pairs and consolidate design foundations

- Correct light success solid states and tertiary text, and dark danger on-solid ink to meet contrast targets while preserving hue direction and state progression.
- Extend radius scale additively with control and dialog tokens; map checkbox, small, default, card, and dialog references without changing component defaults.
- Put Geist Sans and Mono first in font-family stacks with existing fallbacks; no bundled binaries or new dependencies.
- Give neutral solid buttons a discreet Engraved outline without dimensional shifts; preserve flat, outline, tonal, and surface appearances.
