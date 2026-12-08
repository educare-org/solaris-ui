# Solaris — Technical Brand Reference

This reference preserves the Solaris name, logo sources, and current integration.
It is not an art-direction brief or a mandate for a future visual system.
Component contracts remain in `docs/standards/` and the component documentation.

## Canonical assets

The files in `docs/assets/brand/` are preserved byte-for-byte, without
redrawing, regeneration, or changes to application assets.

| Files                                                     | Content                                                | viewBox                 |
| --------------------------------------------------------- | ------------------------------------------------------ | ----------------------- |
| `symbol.svg`, `symbol-on-light.svg`, `symbol-on-dark.svg` | Balanced R1 symbol                                     | `0 0 120 120`           |
| `wordmark/wordmark*.svg`                                  | Lowercase Solaris wordmark, Geist Sans Medium outlines | `0 0 174.3500 50.1660`  |
| `wordmark/lockup-horizontal*.svg`                         | Symbol and wordmark, horizontal                        | `0 0 266.3500 90.0000`  |
| `wordmark/lockup-vertical*.svg`                           | Symbol and wordmark, vertical                          | `0 0 182.3500 163.1660` |

Each wordmark and lockup has `currentColor`, on-light, and on-dark variants.
Use inline `currentColor` only where the SVG can inherit color; an external
`img` needs an explicit-foreground variant. Communicative instances need an
accessible name; decorative repeated marks are hidden from assistive technology.

## Symbol geometry

The preserved SVG paths are the geometric source of truth:

- Construction grid `120 × 120`, center `(60, 60)`.
- Orbit radius `39`, stroke width `10`, core radius `13.5`.
- Orbit-group rotation `-35°`, two `144°` arcs, two `36°` gaps.
- `180°` rotational symmetry and butt caps.

Keep the original paths, precision, transforms, and aspect ratio. The nominal
numbers explain the source; they are not a replacement for its paths.
The arc group and core are separate elements, which also supports the existing
[Orbital Rotation implementation](docs/standards/motion-standard.md#institutional-motion).

## Origin, font input, and licensing

The symbol originated in the owner's `solaris-brand-r1` asset kit, supplied
on 2026-12-01. The original filename was `assets/symbol.svg`. The preserved
wordmark and lockups use Geist Sans Medium, weight 500, lowercase `solaris`;
they are not the discarded Inter proxy outlines.

The font input was sourced from the official
[`geist@1.9.2` distribution](https://registry.npmjs.org/geist/-/geist-1.9.2.tgz)
([upstream](https://github.com/vercel/geist-font)):

- `docs/assets/brand/source/Geist-Medium.ttf`: the original static Medium
  input, 127,660 bytes; historical name-table identification is Geist Medium,
  version 1.900.
- `docs/assets/brand/source/OFL-1.1.txt`: the full SIL Open Font License 1.1,
  preserved with its copyright notice.
- `docs/assets/brand/source/outline_wordmark.py`: the original outlining
  helper, preserved without execution or modification.

The recorded outlining toolchain was FontTools 4.69.1 with Brotli 1.2.1.
The helper uses glyph metrics and explicit tracking, not OpenType shaping.
Its preservation does not authorize regeneration: the preserved SVGs retain
the actual geometry and spacing. No new tracking, minimum size, clear-space,
palette, or optical-adjustment rule is established here.

The artwork was supplied by the owner. No separate artwork license grant or
trademark clearance is inferred from the font license.

## Current application integration

The showcase header embeds the horizontal lockup directly in
`apps/showcase/src/app/shell/shell-header/shell-header.html`; its path geometry
and viewBox match the preserved horizontal source. It does not load the source
from this documentation directory.

The current favicon sources stay in `apps/showcase/public/`:
`favicon.svg`, `favicon.ico`, and `favicon-32.png`. The SVG uses a `100 × 100`
viewBox, a tile with `rx=15`, and the symbol reframe
`translate(50 50) scale(.85) translate(-60 -60)`. Its tile is `#0A0A0A` and
its mark is `#F5F5F5`. These are existing asset values, not a new palette.
The older cropped kit favicon is historical material, not a replacement.

Font loading and distribution are documented in
[Theme Customization](docs/guides/theme-customization.md#fonts). Styling,
accessibility, and motion contracts remain in the corresponding technical
standards; this reference does not duplicate their token tables.
