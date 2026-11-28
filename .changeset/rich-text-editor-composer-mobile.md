---
'@educarehq/solaris-ui': minor
---

feature(forms): add touch support to rich-text-editor composer

On coarse pointers the floating toolbar degrades to a docked scrollable bar, Enter inserts a newline by default (explicit submitTrigger wins), and an internal send button appears while empty sends stay disabled. Editor uses 16px to prevent iOS zoom with 40vh cap, and hover-only block grips are hidden.

feature(forms): add compact toolbar with overflow to rich-text-editor

The toolbarPreset input now works: full forces the complete bar, minimal forces a compact single row (bold, lists, link, plus), default auto-selects by viewport width (minimal at 480px and below, medium with block select up to 720px). Overflow lives in a plus popover with flattened controls and the same color, link and image panels. A phantom vertical scrollbar in the compact row is clipped.
