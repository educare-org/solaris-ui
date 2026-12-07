# Motion Lab — Checkpoints B + C: Timeline and Inspector extraction (2026-12-06)

> Technical checkpoint record for the Motion Lab structural refactor.
> Parent task scope: showcase-only structural consolidation; no redesign, no new
> behavior, no public API change. D-GIT-001 in force: no staging, commit, push
> or publish executed or proposed for execution.
>
> Language of this artifact: English (permanent planning artifact).
> Maintainer communication stays in Brazilian Portuguese (pt-BR).

## 1. Checkpoint B — Timeline (DONE)

Extracted the temporal presentation + transport unit into
`component/motion-lab-timeline.*` (standalone, OnPush, 16 signal inputs,
6 intent outputs). The child owns the `@if (canTimeline())` timeline section
(meta + multitrack + surface scrub slider) and the always-rendered transport
footer (play/pause/reset, reduced-motion switch, playback speed
plain+uniform segmented). It holds NO clock, NO animation registry, NO WAAPI
producers: `seekRequested` maps 1:1 to the parent's `onTimelineScrub`
(including the playhead-owned-by-clock guard), `speedChange` to
`onSpeedChange` (validation stays parent), `playRequested/pauseRequested/
resetRequested/reducedChange` to the existing handlers.

- Intent naming follows the no-output-native lint rule: `play`/`pause`/`reset`
  renamed to `playRequested`/`pauseRequested`/`resetRequested` (+ `seekRequested`);
  `speedChange`/`reducedChange` kept in the Solaris `valueChange` family.
- Two-way bindings converted to one-way + intent with identical observable
  behavior: scrub `[value]` + `(valueChange)` (parent clamps in `seekTimeline`;
  write-back during playback no longer fights the rAF clock), segmented
  `[value]` + `(valueChange)`, switch `[checked]` + `(checkedChange)`.
- Pure reuse, no duplication: `staggerBarLeftFor/staggerBarWidthFor/
staggerFillWidthFor/timelineCursorLeftFor` moved into the child; parent keeps
  `resolveStagger`, `timelineTotalFor`, `effectiveDurationFor`.
- valueChange vs valueCommit preserved (scrub uses valueChange only, unchanged).
- SCSS: host is a flex column (NOT display:contents) so the adjacent rule
  `.motion-lab__timeline + .motion-lab__transport` keeps matching inside the
  child; timeline/transport/forced-colors/2xl/md rules moved by selector anchor.
- `testing/motion-lab-timeline.spec.ts` (12 tests): states, intent emission,
  scrub forwarding without clock ownership, reduced disabled, speed control
  contract, multitrack offsets, stagger hidden outside stagger, total=0 limits,
  dynamic totals, clean destroy. Two authoring fixes during development
  (model-signal reads via `()`, DOM-driven emission instead of instance emit).

## 2. Checkpoint C — Inspector (DONE)

Extracted the whole inspector aside into `component/motion-lab-inspector.*`
(standalone, OnPush, host carries `.motion-lab__inspector`, 23 typed inputs,
14 intent outputs). The child owns: study position header, profiles table,
timing dials, curve group shell + easing preset grid, apply group
(target select + stage/restore + status), per-study config groups
(button states, presence note, stagger steps, brand signature + sizes),
effective/state/technical readouts (grouping computed locally from the
`entries` input; computation of entries stays parent), technical collapsible,
developer export group. The Curve Editor nests inside as a pure widget
(svg + hint + progress + coordinates + code; preset grid promoted to the
Inspector as a study-pertinent control per §8).

- No generic schema renderer, no `Record<string, any>`, no dynamic registry:
  every binding is an explicit typed input/output; option lists and formatted
  rows arrive as parent-computed view data (`speedOptions`, `profileRows`,
  `staggerStepOptions`, `orbitalSizeOptions`, `durationLabel`, `journeyLabel`,
  `studyPosition`, `timeTitle`); `Intl.NumberFormat` cache stays single-owner
  in the parent.
- State ownership unchanged: every child value round-trips to the parent
  signal (`durationChange` → `onDurationInput`, commits preserved,
  override/intent outputs → existing handlers). Curve math, presets
  immutability and clamping paths byte-identical.
- Style ownership final: every inspector/aside selector lives in the child
  SCSS only; the parent keeps zero inspector rules. One deliberate
  encapsulation-scoped duplication remains: the `.motion-lab__preset-grid`
  base + ghost-pressed + `md` touch-target rules (~12 lines) exist in both
  the curve and inspector children, because both templates render that grid
  and emulated encapsulation scopes styles per template (no partials, no
  globals, no ::ng-deep per §10). No parent↔child copies remain.
- `testing/motion-lab-inspector.spec.ts` (15 tests): position header, profile
  table, dial changes without clock ownership, valueChange/valueCommit
  distinction, preset + curve forwarding, override target/stage/restore,
  restore visibility, button states, stagger steps, orbital sizes, stable row
  identity by provenance, technical expansion, export events + status, destroy.

## 3. Curve Editor final shape (adjustment during C)

`MotionLabCurveEditor` is now the pure widget the §6 responsibilities describe:
inputs `curve/code/progressText`, single output `curveChange`; the easing
preset grid moved up to the Inspector (a study-pertinent control like stagger
steps). Its spec dropped the preset test (9 tests); preset behavior is covered
by the inspector spec + preserved parent/e2e suites. Its SCSS is 100%
curve-exclusive (shared copies removed with the shell).

## 4. Validation (Checkpoints B + C)

- `pnpm check` → PASS (contrast guard 0 FAIL; 117 pre-existing non-fatal
  validate-component warnings; vuln advisories pre-existing).
- `pnpm nx test showcase` → 23 files / 183 passed (147 pre-existing + 36 new).
- `pnpm nx test angular` → 339 files / 5958 passed.
- E2E `motion-lab.spec.ts` full matrix on the final (fixed) tree: **108/108
  PASS** (chromium 36 + firefox 36 + webkit 36), including the previously
  flaky override test. History: first C matrix run had one firefox
  status-text race (green 3/3 isolated, environmental) followed by one webkit
  worker crash under 8-worker load (exit code 3221226505 + cascade, same
  known webkit-under-load family); the clean re-run on the fixed tree passed
  all 108 with zero failures. Full-suite background run on the B tree: 1174
  passed / 2 skipped / 18 failed, all failures in untouched areas
  (rich-text-editor, event-editor, progress, chart-shell) matching the
  pre-existing webkit-under-load + firefox-timeout families.
- Visual parity: `captures/baseline-a-*` vs `after-c-*` (final, post-fix):
  design re-verdict **FIEL** on all pairs (viewport, timeline light/dark,
  inspector light/dark/mobile-390). The first verdict (DIVERGENTE) caught the
  real host-class styling defect (§6) that 183 unit + 108 E2E tests had
  missed.
- `prettier --check` on all touched files → PASS; `git diff --check` → clean.
- No changeset added: showcase-only refactor, `check-changeset` PASS.
- Independent reviewers (all read-only, no edits): code-quality verdict PENDING
  (self-review under solaris-code-review during Checkpoint A: Ship, no Must/Should fix — independent verdict awaited before final approval); compliance PASS (architecture/tokens/i18n/a11y/security/comments/API/changeset; only blind spot was branch SHA + check-changeset execution, both covered here); test-engineer PASS with 2 minor follow-up sketches (timeline child NaN/negative inputs; onSpeedChange unknown/non-finite input — frontier gaps, not regressions); adversarial QA PASS (live probe: no duplicated clocks/animations/emissions; 2 pre-existing minor quirks noted — duration-dial mid-flight divergence, stale end after un-reduce; firefox status flake explained as async-pipe/test-timing with flushFrames suite proposal); design FIEL on re-verdict (first verdict DIVERGENTE caught the host-class defect, §6).

## 5. Final complexity comparison

| Unit                         | Before (TS+HTML+SCSS)     | After                                                                   |
| ---------------------------- | ------------------------- | ----------------------------------------------------------------------- |
| MotionLabPage (orchestrator) | 2036 + 1066 + 1157 = 4259 | 1924 + 524 + 742 ≈ 3190                                                 |
| Curve Editor                 | —                         | 148 + 83 + 93 = 324                                                     |
| Timeline                     | —                         | 88 + 123 + 138 = 349                                                    |
| Inspector                    | —                         | 127 + 374 + 224 = 725                                                   |
| Total implementation         | 4259                      | ≈ 4588 (+329: explicit IO contracts + relocated — not removed — styles) |
| New child specs              | —                         | 232 + 286 + 438 = 956                                                   |

The parent kept the playback engine, WAAPI producers, clocks, geometry
measurement, cleanup, reducer/reduced-motion sources, formatting cache and
entries computation by design (§4). Line delta is auxiliary; the real gains:
single-owner states with typed intent boundaries, per-unit testability
(36 focused child tests), style ownership per responsibility, zero behavior
delta (108/108 E2E + pixel parity).

## 6. Post-checkpoint fix: Inspector host styling (2026-12-06, before merge)

Independent design review of the C captures returned DIVERGENTE: the study
stage rendered empty and the inspector invaded the study-header row. A live-DOM
probe confirmed the cause: the Inspector used `host: { class:
'motion-lab__inspector' }`, but under emulated encapsulation a plain class
selector compiles to `.motion-lab__inspector[_ngcontent-CHA]`, which never
matches the host (it carries `_nghost-CHA`, not `_ngcontent-CHA`). No shell
rule applied: host stayed `display: block`, header `display: block`,
`max-height: none` — while unit tests (183) and E2E (108) stayed green because
no suite asserts computed styles.

Fix (no contract change): the child template owns a real
`<aside class="motion-lab__inspector">` again; the host is transparent
(`:host { display: contents; }`, same as the curve widget), so the aside
becomes the direct grid item and every relocated selector matches 1:1.
Verified by probe (host `display: contents`, header `flex`/`space-between`,
`max-height: 724px`, 5 lanes in viewport, zero console errors) and by
re-captured `after-c-*` viewports. Re-verdict requested below returned FIEL;
E2E matrix re-run on the fixed tree: 108/108 PASS (chromium 36 + firefox 36

- webkit 36; the earlier webkit worker crash did not reproduce). Lesson
  recorded: host-class styling is not a valid pattern under emulated
  encapsulation; visual parity must be probed with computed styles, never
  eyeballed from element crops.

## 7. Limitations

- The firefox matrix flake above (isolated-green) stays recorded; no
  timeout/retry inflation was applied.
- Sonar remains IDE-only UNVERIFIED per policy.
- Final `pnpm verify` integral was launched in background; result recorded in
  STATE.md on completion.
