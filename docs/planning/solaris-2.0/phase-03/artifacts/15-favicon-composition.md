# 15 — Favicon Composition (option C approved — DEFINITIVE)

> Language: English. Working-tree implementation, uncommitted, for human review.
> Authority: maintainer task "Phase 03 Typography Distribution" § "Approved Brand
> Asset Integration" (favicon item) + option-C approval (exact reference SVG).
> Scope is STRICTLY the favicon composition. Institutional symbol, lockups,
> wordmarks, components, typography distribution: untouched, not reopened.

## 1. Problem

The kit `assets/favicon.svg` (viewBox `12 12 96 96`) draws the Balanced R1
symbol at ~92% of the tile: arcs nearly touch the tile edges, no resting
negative space. Same source of truth, wrong optical fit for a 16–48 px mark.

## 2. Approved composition (option C, maintainer reference — implemented verbatim)

- viewBox `0 0 100 100`; tile rect 100×100, `rx=15` (**15.0%**), fill `#0A0A0A`
  (Carbon dark, opaque; transparency only in the corners outside the rounded tile).
- Reframe `translate(50 50) scale(.85) translate(-60 -60)`, uniform, about the
  symbol center: measured visual span 88 → 88 × 0.85 = **74.8 units = 74.8%**
  occupancy; margins (100 − 74.8)/2 = **12.6 units = 12.6%** per side.
  (Bbox 88×88 measured numerically, stdlib Python: arc sampling + stroke
  width + core + −35° rotation — script `vfjob/favicon-bbox.py`, local-only.)
- Symbol: kit paths at **canonical precision** (reference SVG carried rounded
  3-decimal coordinates; canonical `22.908796/47.948337/97.091204/72.051663`
  values win per the approval note), rotation −35°, stroke-width 10, default
  butt caps (reference omits `stroke-linecap` = kit behavior), core r13.5.
- Stroke/fill `#F5F5F5` monochrome light, exactly as the approved reference
  (this supersedes the earlier `#FFFFFF` draft — the reference is authoritative).
- No outer white border, no shadow, no frame, no rasterization padding.
- Files: `apps/showcase/public/favicon.svg` (approved composition),
  `favicon.ico` (multi-size 16/32/48, PNG-compressed entries with preserved
  alpha — stdlib-built, `vfjob/make-ico.py`), `favicon-32.png` (raster reference, 32px).
  `index.html`: svg link + ico fallback + `theme-color` (light/dark);
  `?v=4` query strings so browsers refetch past all previous marks
  (placeholder ICO → oversized kit copy → superseded 78% draft). Relative hrefs:
  subpath-safe.

## 3. Validation (executed)

- Served (production `dist`): `/favicon.svg?v=4` 200 `image/svg+xml`,
  `/favicon.ico?v=4` 200 `image/x-icon` 3,211 B, zero 404s; `dist` bytes
  byte-identical to `public/` sources.
- ICO structure parsed: ICONDIR (0,1,3), entries 16/32/48 with correct offsets;
  all three blobs valid PNGs **with alpha**; entry corners transparent at
  32/48px (16px corners carry dark tile-edge AA only — correct, invisible on
  dark tabs, smooth edge on light tabs).
- Edge-pixel halo scan (stdlib PNG decoder, all sizes): **zero light-fringe
  partial-alpha pixels** — no white matte contamination; opaque pixels are
  bimodal (white symbol / dark tile + legitimate AA mids).
- Renders 16/32/48 on light AND dark (`review-favicon-matrix.light-dark.png`):
  tile + arcs + core legible at 16px, breathing room at 32/48px; dark tile
  blends into dark tabs by design (white mark carries it).
- Before/after (`review-favicon-before-after.1440-light.png`, kit original vs
  approved composition at 48px, both themes): occupancy drop 92%→74.8% visible,
  geometry identical (same arcs — uniform transform only).
- Production build PASS (assets copied verbatim to `dist`); `dist` bytes
  re-checked post-build.
- Browser tab chrome itself is not screenshotable — stated, not overclaimed.
  Kit's own 16/32px optical checks (phase-02) remain the tab-render reference.
- Cache: `?v=4` forces refetch of the definitive composition; hard-refresh still
  advised once on rollout (favicon caches are notoriously sticky).

## 4. Design Reviewer verdict (option-C captures inspected)

- Legibility + optical balance: restful margins, mark reads at 16px, no
  distortion (uniform transform of the approved geometry), no halo, alpha
  correct in all three ICO entries.
- Verdict: **APPROVE-with-notes** (aesthetic sign-off stays with the maintainer).
