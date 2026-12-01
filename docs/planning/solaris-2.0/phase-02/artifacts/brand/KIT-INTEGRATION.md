# OpenCode integration — Phase 02 handoff

The maintainer has approved the Balanced R1 symbol and B wordmark direction. Use `brand.json` and the canonical SVG files in `assets/` as the source of truth. Do not explore alternate symbols or modify approved geometry.

1. Copy this kit into the Phase 02 planning artifacts directory. Record the approval in DECISIONS.md and update PHASE_SPEC/STATE according to the continuity protocol (do not rewrite the original contract without authorization).
2. Inspect existing brand assets and record affected paths. Do not replace production assets until the relevant implementation phase is approved.
3. Obtain Geist Sans from the verified official source (https://github.com/vercel/geist-font), respecting its license and project dependency policy. Use weight 500. If a local compatible Python/fontTools environment exists, run `python tools/outline_wordmark.py <local-font-path> <candidate-output-dir>`. Otherwise use an existing approved vector outlining workflow. The helper uses glyph metrics and explicit tracking, not OpenType shaping; verify kerning and appearance visually. Do not install tooling without authorization.
4. Review the actual Geist wordmark, optical alignment and lockups against direction B. Produce light/dark previews and small-scale captures, then request human approval. Do not ship the Inter preview.
5. Use the currentColor symbol only for inline SVG or a compatible context; for `<img>` select an explicit foreground asset. Do not use innerHTML, bypassSecurityTrustHtml or arbitrary SVG injection. Reconcile with the Solaris token and icon rules; no raw UI color exception is implied by these brand assets.
6. Validate rendering at 16, 24, 32, 48, 64 and 128 px, accessible names, SSR/hydration and high-contrast behavior as applicable. Keep animation exploratory until Phase 04.
7. Preserve no-commit/no-push/no-merge rules. Report in Brazilian Portuguese; persistent technical documentation in English. Do not start Phase 03 automatically.
