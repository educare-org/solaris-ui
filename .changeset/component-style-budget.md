---
'@educarehq/solaris-ui': patch
---

Raise the showcase production `anyComponentStyle` error budget from 36 kB to 44 kB. The component spacing-token API (per-component `--solaris-*-*` variables defaulting to semantic tokens, ~300 new customization points across table, rich-text toolbar and 90+ other components) legitimately grows the two largest stylesheets (`table.component.scss` ~38 kB, rich-text `toolbar.component.scss` ~41.5 kB); the previous ceiling predates it. Warning budget (24 kB) still flags further growth.
