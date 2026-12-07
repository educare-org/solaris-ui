---
'@educarehq/solaris-ui': minor
---

Add Solaris Motion foundations: fundamental scale, profiles, and primitives

- Add the Phase 04 fundamental duration scale (feedback 100ms through expressive 680ms) and precision/fluid/elastic easings as an additive layer; all pre-existing motion tokens keep their exact values and behavior.
- Add semantic duration aliases (enter/state/spatial) mapped onto the frozen scale, a dormant stagger step, and a profile-adjustable spatial distance for new primitives.
- Add the `data-motion-profile` contract (off/subtle/standard/expressive) with documented precedence: reduced-motion accessibility layers always win over profiles.
- Consolidate reduced motion: zero the autoplay duration and every new token in the media query, attribute, and theme reduce paths.
- Add opacity-only fade enter/exit keyframes and mixins plus a capped, token-driven stagger mixin; no `transition: all`, no `!important`.
