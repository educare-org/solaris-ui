# 14 — Brand Asset Integration (approved exception)

> Language: English. Working-tree implementation, uncommitted, for human review.
> Authority: `D-BRAND-002` (APPROVED one-off exception). No showcase redesign,
> no library icon changes, no brand motion. `D-GIT-001` fully in force
> (no staging/commit/merge/push).

## 1. Inventory (before)

| Surface                                    | Before                                                                           | Verdict                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `apps/showcase/public/favicon.ico`         | 15,086 B Angular CLI default placeholder                                         | **Replace** (legacy, not Solaris)                                                         |
| `apps/showcase/src/index.html`             | single `favicon.ico` link, no SVG, no `theme-color`                              | **Extend** (SVG + fallback + theme-color)                                                 |
| Header `.shell-header__brand-mark`         | CSS-drawn rounded square, `background: primary-solid`                            | **Replace** with Balanced R1 symbol (was a placeholder, not the approved mark)            |
| Header name                                | translated `shell.brand.name` ("Solaris UI")                                     | **Keep** (product identifier, i18n intact)                                                |
| Sidebar                                    | no brand element (nav only)                                                      | **Nothing to replace**                                                                    |
| Mega-menu examples                         | translated demo text "SOLARIS" in `mega-menu.brand`                              | **Keep** (consumer-slot demo content, translatable by design; not institutional identity) |
| Storybook (`packages/angular/.storybook/`) | `main.ts` + `preview.ts` + `tsconfig.json` only, no static assets, no brand refs | **NOT APPLICABLE** (nothing to replace)                                                   |
| Manifests                                  | none in showcase                                                                 | None created (out of scope; recorded)                                                     |

## 2. Changes (working tree, uncommitted)

- `apps/showcase/public/favicon.svg` — kit `assets/favicon.svg`, byte-identical
  (SHA256 `0B49B195…`, 475 B): dark tile `#0A0A0A` r18 + light orbital strokes.
- `apps/showcase/public/favicon.ico` — kit `assets/favicon.ico`, byte-identical
  (SHA256 `C397D73D…`, 2,170 B), replacing the 15,086 B CLI placeholder.
- `apps/showcase/src/index.html` — SVG link first, ICO fallback, `theme-color`
  `#ffffff` + dark `media` variant `#0a0a0a`. Relative hrefs (subpath-safe).
- Header mark — inline kit `assets/symbol.svg`, byte-identical paths/viewBox
  (`currentColor`, inherits heading color, monochrome per identity); only delta
  vs kit file is `focusable="false"` (HTML best practice, no geometric effect);
  wrapper keeps sizing via `spacing-8`, `aria-hidden` preserved.
- No Inter proxies used anywhere. No symbol redraw. No arbitrary colors
  (tile/stroke bytes are the kit's own). No lockup swap of the product name.

## 3. Validation

- Served bytes: `/favicon.svg` 200 `image/svg+xml` 475 B; `/favicon.ico` 200
  `image/x-icon` 2,170 B — no 404s.
- Favicon render: `review-brand-favicon-doc.png` — dark tile + light orbital
  symbol + core legible (kit's own 16/32px optical validation in phase-02
  `previews/symbol-*.png` stands; browser tab chrome is not screenshotable —
  stated, not overclaimed).
- Header render: `review-button.1440-light.png` (light) +
  `review-brand-header.1440-dark.png` (dark) — symbol crisp at 20px,
  monochrome in both themes, product name intact, layout unchanged.
- Production build PASS (brand assets copied verbatim to `dist`).
- Geometry preservation: kit hashes re-verified post-copy (see §2); no path,
  viewBox, or stroke edits.

## 5. Design Reviewer verdict (real captures inspected)

- Inspected: `review-brand-header.1440-dark.png` (symbol + name, dark),
  `review-button.1440-light.png` re-shot post-change (light header),
  `review-brand-favicon-doc.png` (tile + strokes + core at small size),
  plus programmatic checks (200s, byte-identical hashes, MIME types).
- Coherence: monochrome orbital mark inherits heading color in both themes;
  favicon tile reads as designed; product name and layout untouched; no
  placeholder blue square remains anywhere in the header.
- Notes: browser tab chrome itself is not screenshotable (stated in §3);
  mega-menu demo text and sidebar intentionally unchanged (recorded rationale).
- Verdict: **APPROVE-with-notes**. Aesthetic sign-off stays with the maintainer.

## 7. Header lockup alignment (closure task — official composition)

- Previous state (agent implementation): Balanced R1 symbol (20px box) + `"Solaris UI"` HTML text in a taller line-box, top-biased inside the flex link — the perceived top/bottom imbalance. No icon+HTML-text reconstruction is permitted (§2.1).
- Fix: replaced icon+text with the **official horizontal lockup inlined byte-identical** from `phase-02/artifacts/wordmark/lockup-horizontal.svg` (single `currentColor` SVG, `prettier-ignore`d line with provenance comment; only `aria-hidden`/`focusable` differ; no path/viewBox/geometry change). Span renamed `brand-mark` → `brand-lockup` (`display:block`, height `var(--solaris-spacing-11)` = 36px → width ≈106.6px ≥ 100px recommended minimum, derived not arbitrary); link `align-items:center`; dead text props (font-size/weight, gap) and orphaned `.brand-name` mobile rules removed. No text content remains in the link; translated `aria-label` preserved; `shell.brand.name` translation keys intentionally retained (zero checker risk, still the product name).
- Official asset authority: Balanced R1 + Geist Sans Medium 500 vector outlines, proportions/spacing/kerning approved; no Inter anywhere; symbol/wordmark untouched. ViewBox `0 0 266.3500 90.0000` kept UNCHANGED: measured ink x[12, 262.35] y[12, 78] — vertical pads symmetric 12/12, wordmark ink center y=45.0 = box center, so no app-side reframe was warranted (right-side 4u pad is trailing edge with no adjacent content; recorded, not altered).
- Validation (real showcase, production build): header 65px (64 + 1px border); lockup renders **36.0 × 106.53px**; gaps **14px top / 15px bottom** (the 1px delta is the bottom border itself — 14/14 within the content box: optically centered, not box-centered-only); `currentColor` resolves per theme (light `#16191e`, dark `#ffffff`, HC `#000000`); link box = svg box; mobile 360px identical 106.53×36. Captures: `review-header.1440-{light,dark,high-contrast}.png` (full header), `review-lockup.{light,dark,high-contrast}.png` (brand crop, original resolution), `review-header.360-light.png`, `review-header.json` (machine measurements). Before: `review-button.1440-light.png` (symbol+text, same 1440 dimensions).
- No radius/data-color API change; no variant added; no animation touched; no redesign (header height/layout/padding untouched).

## 8. Restrictions honored

- No redesign (header layout, sidebar, pages untouched beyond the mark swap).
- No `tools/icons` changes. No motion/animation added.
- Identity not forced on library consumers (header/favicon are showcase-only).
