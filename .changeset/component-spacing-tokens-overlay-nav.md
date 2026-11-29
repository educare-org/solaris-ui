---
'@educarehq/solaris-ui': minor
---

Tokenize overlay and navigation spacing: expose component-level CSS variables for dialog (backdrop, close, header, footer, actions, breadcrumb, nav, flow), breadcrumb, pagination, tabs, segmented-control, stepper, mega-menu and editable-tabs, defaulting to previous values so consumers can override padding, gap, radius and positioning without `ng-deep`. Fixes stepper focus outline using spacing instead of border-width tokens and segmented indicator radius using spacing instead of radius tokens.
