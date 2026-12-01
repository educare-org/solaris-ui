# Solaris — Orbital System / Balanced R1

## Status

The maintainer approved Balanced R1 and wordmark direction B. The standalone symbol is ready for integration; the wordmark typography direction is approved but final Geist Sans outlines and lockups require visual review. The supplied Inter Medium outlines are previews only, not a substitute for Geist.

## Symbol

120 × 120 construction grid, center (60, 60), radius 39, stroke 10, solid core radius 13.5, rotation −35° in SVG coordinates, two 144° arcs separated by two 36° gaps, straight ends, 180° rotational symmetry. Arc coordinates are computed from the shared center and angle, not hand-adjusted independently.

Use `assets/symbol.svg` for inline currentColor usage; use the explicit foreground variants for external SVG images. Preserve aspect ratio. Do not add glow, gradients, separate part colors, skew or distortion. Proposed clear space: 10 grid units beyond visible ink; proposed minimum symbol canvas: 16 px. Confirm the actual target UI. The favicon has its own dark tile and cropped viewBox.

## Wordmark B

Lowercase `solaris`, Geist Sans weight 500; candidate tracking −2 at font size 58 units (−0.03448em). Actual outlined glyphs and optical spacing are pending. Use the supplied generator with a verified local Geist Sans font. Reassess kerning, optical alignment, and horizontal and vertical lockups before approval. Never promote the Inter proxy as a final asset.

## Color and motion

Monochromatic #171717 on light and #F5F5F5 on dark are brand asset colors, not newly approved component tokens. #4463E0 is only the institutional accent candidate. The motion study rotates the orbital ring by 180° once, with reduced-motion support. Timing is exploratory and subject to Phase 04; do not loop the header mark.

## Accessibility

Use an accessible name when the symbol communicates identity; hide decorative repeated marks and avoid duplicate names in links. Validate high-contrast mode, small-size raster rendering and actual backgrounds. Do not rely on inline SVG styles or external fetches for brand rendering in Angular.

## Limitations

No trademark or similarity clearance was performed. Font source verification: https://github.com/vercel/geist-font (SIL OFL). Actual Geist binary was unavailable in the generation environment. No font binaries are included. No Solaris source files were edited.
