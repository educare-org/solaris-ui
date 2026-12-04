---
'@educarehq/solaris-ui': major
---

Replace the `fullWidth` and `equalWidth` boolean inputs of `solaris-segmented-control` with the `distribution` input (`'intrinsic' | 'uniform' | 'stretch'`, default `'intrinsic'`). `intrinsic` preserves the previous default compact behavior, `uniform` replaces `equalWidth` (equal widths sized by the largest option, group stays compact), and `stretch` replaces `fullWidth` (equal widths across the full available width). There is no compatibility alias: `[fullWidth]="true"` becomes `distribution="stretch"`, `[equalWidth]="true"` becomes `distribution="uniform"`, and dynamic `[fullWidth]="expanded"` becomes `[distribution]="expanded ? 'stretch' : 'intrinsic'"`. The same release adds the `plain` appearance (transparent container, tonal selection indicator, discreet hover) which works in every distribution mode.
