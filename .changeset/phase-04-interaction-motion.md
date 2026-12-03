---
'@educarehq/solaris-ui': minor
---

Adopt Motion foundations in representative interactions

- Popover anchors overlay motion to the rendered side: `getConnectedSide` maps the CDK connection pair to `top`/`bottom`/`start`/`end`, with matching enter/exit keyframes and mixins for side placements.
- Tooltip enters and leaves with opacity-only fade (fast, placement-agnostic); shared tooltip keyframes stay available.
- Collapsible consumes the shared expand/collapse and chevron mixins with identical rendered output.
- Toast stacks support opt-in staggered entrances via `data-stagger` on the container; delays stay profile-driven and never gate interaction. The loading spinner also freezes under the `off` motion profile.
- Press feedback resolves to the documented `0.99` scale on buttons and icon-buttons, and physical `:active` no longer fires on disabled or loading controls.
- Every color-only motion site now ships the doubled reduced-motion guard.
