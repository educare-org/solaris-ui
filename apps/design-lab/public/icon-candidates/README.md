# Icon Candidates — Historical Pilot Snapshot

This directory is a **read-only historical snapshot** of the Iconography Pilot
(18 concepts, 42 SVGs, closed in `9935c655`).

Canonical artistic authority now lives in `packages/icons/src/collection/`
(one directory per concept: `outline.svg`, optional `solid.svg` /
`duotone.svg`, plus trilingual `icon.json`). The C.2 integration copied the
42 approved drawings byte-identically, except for added `data-layer` /
`data-treatment` markers on the 13 approved Duotone secondaries (Fill or Dim).
Geometry, paint order, colors, opacities, and optical compensations (including
the search handle at 2.25 against the 1.75 ring) are unchanged.

Do not edit the SVGs in this directory. Do not create a second authoring
collection. Experimental Design Lab evaluation mechanisms
(`apps/design-lab/src/app/iconography/`) keep working against this snapshot;
any lasting change must go through `packages/icons/src/collection/` and the
`pnpm icons:build` + `check-generated` gate, per the Icon Design Standard.
