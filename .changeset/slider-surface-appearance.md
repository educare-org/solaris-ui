---
'@educarehq/solaris-ui': minor
---

Add `surface` appearance to `solaris-slider`. The new `appearance` input (`'default' | 'surface'`, default `'default'`) renders a fully rounded neutral pill track with a contained circular thumb carrying the semantic color. Thumb travel respects a 2px inner inset on every size and orientation, so pointer mapping and visual positioning share the same effective travel with no grab jumps. Hover gains surface contrast without scaling the thumb, focus keeps the `focus-visible` ring, dragging stays immediate, and the release pop is disabled. Fully backward compatible: omitting `appearance` preserves the current look and behavior.
