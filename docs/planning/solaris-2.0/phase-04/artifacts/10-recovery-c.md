# Phase 04 Recovery C — Production Integration & QA (04R-C)

> Execution record (2026-12-02). Exclusive scope per the maintainer task:
> integrate the approved R2 visual reference
> (`artifacts/prototypes/solaris-motion-playground-r2.html`, preserved
> verbatim, accepted as the 04R-B visual reference) into the real Solaris
> Motion infrastructure as a production Experience page; DESIGN.md
> reconciliation (§5); outstanding 04R-A validation (§6); L3 QA (§7);
> real browser evidence + mandatory gates (§8). No new dependencies,
> agents, skills, or packages. No global showcase redesign. No Git writes
> (D-GIT-001). No Phase 05.

## 1. Reference acceptance (task §1)

- Continuity protocol executed: branch `feature/04-motion-recovery` @
  `6ab8536b`, single worktree, pre-existing `main` stash untouched,
  nothing staged/committed/pushed (verified repeatedly via
  `git status --short` / `git stash list`).
- R2 prototype read in full (42-line single file: 6 tabs, workspace with
  head + subnav + stage + transport + 300px inspector, reference
  collapsible, study-notes, lab-only speed .25/.5/1, reduce toggle) and
  accepted as the 04R-B visual reference. File preserved verbatim —
  never modified (protected additionally via `.prettierignore` so
  `format:check` never rewrites it).
- Skills loaded natively: solaris-continuity, solaris-simplification,
  solaris-motion, solaris-interface-guidelines, solaris-code-review.

## 2. Collision and serialization (blocker, resolved)

- At ~10:14–10:22 UTC a second live `opencode` session wrote the same
  `motion-lab/` files concurrently (template `effectiveCurveCss()` /
  `editorGeometry()` / `playLabelKey` vs class `activeCurve` +
  `MotionLabMode`; tree did not compile). Detected via lead-subagent
  `edit` precondition failure + mtime/process evidence (second PID
  26892 + pty 9284; new writes at 10:19:16/17, 10:21:45, 10:22:15).
- All writes frozen; read-only variant assessment (explore subagent):
  variant A coherent (`component.ts` + `component.html` + `functions/` +
  `model/`, all TS bindings resolved), variant B orphaned
  (`translation/*.json` new schema, `testing/motion-lab.spec.ts` new
  testids, scss fragments).
- Maintainer authorized stopping the other session; verified 3+ min of
  zero writes + pty exit before resuming as sole writer. Single-source
  full rewrite followed (R2 as authority), never piecemeal merge.
- No work lost on either side: variant-A logic kept where
  contract-correct; valid variant-B fragments (testids, key schema)
  absorbed; foreign `motion-lab-recovery.contract.spec.ts` evaluated as
  valid and kept (1-line fix); dead variant-B orphans overwritten by the
  coherent rewrite.

## 3. Visual integration (task §2)

- `/motion/lab` recomposed as an Experience page per
  `showcase-content-standard.md` §0: per-route layout, 6 contextual
  studies (one at a time), contextual subnavs, wide dotted-grid stage,
  contextual inspector, transport with lab-only speed, Carbon surfaces,
  secondary study-notes, implementation reference.
- `app-docs-page-layout` / header / footer / section dropped on this
  route (verified: zero matches in `motion-lab/`); institutional shell,
  sidebar, header, favicon, identity preserved; no second institutional
  header, no redundant breadcrumbs (real `solaris-breadcrumb`
  parent + current instead).
- Real Solaris components/directives throughout: `solaris-tabs` (+ tab
  - tab-panel, roving arrows/Home/End/wrap), breadcrumb, button
    (`size=sm ghost` + `pressed`), switch, segmented, tooltip, popover,
    collapsible (presence study only), code-block, badge, translate pipe.
    Geist + canonical tokens; no hardcoded styles; no copied prototype
    hardcodes as production.
- Maintainer review directives (11 items) all applied: tabs, breadcrumb,
  prev/next footer (`MOTION_LAB_PREV` restored; footer hides the absent
  side per standard), 1320px lateral breathing room, directive audit,
  mover containment, full i18n, transport/preset spacing, interactions
  restructure (sub-selector to subnav; demo-card surface for switch
  legibility), inspector captions, reduced switch in transport,
  reference as plain code-block.

## 4. Demonstrations (task §3)

- **Profiles**: Off (0ms Immediate) / Subtle (300ms Contained 2px
  stagger 0 Fluid) / Standard (300ms Balanced 4px stagger 0 Fluid) /
  Expressive (300ms Expanded 6px stagger 40ms Elastic) — effective
  contracts (duration + distance + stagger + easing), never four
  speeds; isolated `data-motion-profile` per card; same entrance.
- **Easing**: 5 simultaneous lanes (Standard/Precision/Fluid/Elastic +
  editable Custom) under equal distance + duration; interactive Bézier
  editor (draggable handles mouse/touch/keyboard arrows,
  `role=slider` + values, numeric X1 Y1 X2 Y2 with X clamped 0..1,
  overshoot/undershoot zones, full axes, presets, play + copy CSS
  expression). Custom forks to a lab-local signal; presets immutable;
  movers constrained to lane bounds.
- **Interactions**: one component at a time via subnav (Button / Switch /
  Segmented); real primitives; enabled/disabled/loading preserved
  (press ~1% suppressed when not enabled); rapid retarget without
  origin restart.
- **Presence**: real popover (anchor, side placements, Escape,
  reopen-during-close, document-level Escape closes) + real collapsible
  expand; open/close/reopen/interrupt; focus kept sane.
- **Spatial**: progressive interruptible `grid-template-columns`
  `1fr³ → 2.5fr 1fr 1fr` transition (real geometry) + representative
  6-item stagger (interval 0/40/80, capped at 6, never gates
  interaction); no physics engine.
- **Brand Orbital Rotation** (contract-exact): Balanced R1 canonical
  geometry; 180° clockwise; 680ms; `cubic-bezier(0.16, 1, 0.3, 1)`;
  arcs-group only (core + wordmark static); opacity/scale constant; no
  loop; static under reduced motion; symbol always mounted; monotonic
  accumulator retrigger (mid-flight restart retargets from the live
  value — fixes the atan2 read-back snap found by adversarial QA).

## 5. Inspector and developer experience (task §4)

- Contextual inspector per study with four honest classes: production
  token (sampled), effective computed (computed style / WAAPI timing),
  laboratory override (speed, curve, size — badged), experimental
  (Custom curve). No synthesized value presented as measured (verified
  by code-quality review).
- Speed control lab-only; never mutates tokens. Plain-language caption
  per entry (maintainer directive). `solaris-badge` for kinds (wrap fix
  verified: zero truncation probe-side). `solaris-code-block` (no
  collapsible) for copyable examples. No empty/duplicate docs; full
  Overview/Foundations/Primitives/Accessibility remain Phase 10 scope.

## 6. DESIGN.md reconciliation (task §5, D-DESIGN-002)

- Callouts: stripe downgraded from default to one permitted functional
  indicator (2 spots), preserving D-VISUAL-037.
- Motion Do's aligned to Balanced (medium 320ms) + Fluid with frozen
  fast/normal untouched.
- Frontmatter: experimental wordmark tracking (`-0.02em`) removed;
  motion roles annotated (exit = fast + accelerate, enter = normal +
  decelerate; expressive 680ms = global step, orbital 680ms =
  brand-exclusive); token names qualified to full
  `--solaris-motion-*` forms.
- No new normative values; D-PEND-001 residual scope untouched.

## 7. Outstanding technical validation (task §6)

- Profile matrix re-run on all three browsers after serialization
  normalization: **27/27 PASS** (9 × chromium/firefox/webkit;
  `motion-profiles.spec.ts` unchanged).
- Reduced motion in nested scopes (attribute, theme, OS preference):
  covered by the matrix + lab-level `motionReduced()` (local toggle +
  OS media + document-global via MutationObserver) freezing WAAPI and
  CSS; structural guards keep aesthetic descendants from reintroducing
  motion (D-MOTION-PROFILE-001, unchanged).
- Token checker `--solaris-lab-track-distance`: fixed WITHOUT
  weakening — the token is defined on `.motion-lab` with a token
  source and genuinely consumed; `check-token-references` clean.
- Aliases, exit timing, unmount contracts: exit zeroed in Off/both
  reduced mechanisms/theme (04R-A, intact); orbital seamless (no
  unmount; accumulator); interruption generation-counters + destroy
  cleanup (incl. RAF cancel).
- Formatting drift: resolved in isolation — 4 in-diff files via
  `prettier --write` (content verified intact: zero decision IDs lost,
  `git diff -w` shows only the added rows/normalization) + junk
  (`.playwright-mcp/`, `playwright-report/`) and the frozen R2
  prototype routed to `.prettierignore`; `nx format:check` PASS.
- No general duration remap performed (explicitly out of scope).

## 8. Quality assurance L3 (task §7)

- Lead Developer: coordinated implementation + all corrections.
- Test Engineer: 18-test observable e2e rewrite (deterministic waits),
  27/27 matrix, staged→applied flow; role-gate constraint recorded.
- Code Quality Reviewer: MUST-FIX (breakpoints→mixin, slider
  semantics, `$any`) + 6 notes — all applied; SHIP after fixes.
- Adversarial QA: environmental BLOCKED for live runs (no
  shell/server in its sandbox) — deterministic trace verdicts + repro
  packets; 1 MAJOR (orbital read-back snap) + 11 minors — all fixed
  (accumulator, reset/switch-state parity, invalid-input restore,
  hit target, document Escape, subtle→Fluid, Custom reseed, global
  reduced, Play labels).
- Design Reviewer: FIEL COM NOTAS vs R2 (17 per-area captures
  `04r-c-fidelity-*`); subnav position + study-notes + truncation
  notes — all applied; aesthetic acceptance left to the maintainer.
- Compliance Reviewer: PASS on PHASE_SPEC §§4,7–13,15,17 + all
  applicable decisions + MUST guards; 1 minor FAIL (raw `gap: 25px`)
  fixed; D-GIT-001 verified by this session.
- Reviewer independence and file permissions preserved throughout.

## 9. Evidence and acceptance criteria (task §8)

- Real browser evidence (dev server, chromium): 6 areas × light,
  easing + orbital mid-flight frames, dark theme, forced-colors high
  contrast, desktop 1440 / ultrawide 1920 / mobile 390 / 200%-zoom
  equivalent, keyboard focus + Enter activation, reduced toggle (0
  running animations asserted), OS `prefers-reduced-motion` (0 running
  asserted), spatial expanded, popover open + Escape, curve keyboard
  edit, en-US + es-419 full-page (`solaris:locale` override),
  study-notes + reference captures — all under
  `phase-04/artifacts/captures/04r-c-evidence-*` (+ 17
  `04r-c-fidelity-*` per-area captures).
- Temporal evidence: mid-flight frames (easing 200ms, orbital 340ms),
  interruption/reopen/reversal covered by e2e (`finished`-gated,
  mid-flight seeks, chained replays) — 19/19 × 3 browsers.
- Divergences vs R2: justified only (production tokens/components for
  prototype hardcodes; pt-BR shell locale; shell chrome vs mast;
  per-mode labels localized). Subnav position + study-notes realigned
  to R2 during this checkpoint. One known minor cosmetic: badge
  ellipsis — FIXED and probe-verified (`truncated:false` × 4).
- Console: only benign ResizeObserver-loop dev-mode noise; zero
  pageerrors in the evidence run.
- Mandatory gates: unit `pnpm nx test showcase` 18 files / 133 tests
  PASS; full `pnpm test` (angular + showcase + SSR) PASS;
  `test:coverage` PASS (threshold-gated 85/83/85/85); build +
  build:schematics PASS; `size-limit` 400.08 kB vs 420 kB PASS;
  `check:bundle-import` + `package:check` PASS; `pnpm check` PASS;
  `format:check` PASS; Sonar IDE-only (UNVERIFIED per policy).
  Two `pnpm verify` incidents, both resolved with evidence: (a) 16
  `check-comments` errors in the new e2e specs (collapsed to
  single-line `Exception` form); (b) one flaky `@nx/playwright/plugin`
  worker crash failing `build` (environmental — retry green, plus
  fresh production builds serving all e2e runs); (c) `format:check`
  on the new unit spec + the R3 prototype (spec normalized,
  frozen prototype routed to `.prettierignore`, gate re-run green). `format:check` PASS; Sonar IDE-only
  (UNVERIFIED per policy).
- Results classified PASS / FAIL / BLOCKED / NOT RUN consistently;
  thresholds and 420 kB budget preserved.

## 10. Continuity and Git (task §9)

- `PHASE_SPEC.md` preserved verbatim; this file + `STATE.md` carry the
  checkpoint; `INDEX.md` updated; historical reports preserved.
- R2 prototype + all evidence paths recorded; no new dependencies,
  agents, skills, or packages; no global redesign; no Phase 05.
- D-GIT-001 preserved: zero add/commit/amend/merge/rebase/reset/stash/
  tag/push/publish. Stash `stash@{0}` intact. Commit proposals below
  are proposals only.

## 11. Maintainer UX directives (11 items, all applied)

solaris-tabs; breadcrumb; prev/next footer; 1320px breathing room;
directive audit; mover containment; full i18n + badge component;
transport/preset spacing; interactions restructure + switch legibility;
inspector captions; reduced switch in transport + plain code-block
reference. Verified via screenshots + probes in §9.

## 12. Post-close R3 refinement (2026-12-02, maintainer-approved R3)

Visual authority superseded to `artifacts/prototypes/solaris-motion-playground-r3.html` (D-R3-001; experimented live; R2 preserved). Implemented on the accepted base (no rebuild): Obsidian via localized token overrides (no global theme change); tabs above/outside workspace; independent inspector (scroll + sticky + full-bleed dividers + named groups); hybrid timeline (play/pause/reset/scrub/elapsed/speeds) + stagger multitrack; journey-mapped easing (start 18%, length 62%, run-off margins; clamp removed per §7, excursion visible, settle exact); explicit local overrides with restore (Profiles/Brand excluded); Production vs Experimental export (speed never folded in) in collapsed Solaris Collapsible; Solaris Tabs/Segmented/Slider/Input+FormField/Card/Badge/Switch/Button adopted; Bézier inputs without spinners, localized, keyboard/AT, inset focus; brand sizes 16/24/32/48 + 96/160; mobile order + 44px + viewports + real 200% zoom + 3 locales. Collision with second session resolved by maintainer adjudication (only R3+breadcrumb are theirs; my tree rebuilt as sole author, D-SERIAL-001). L3 R3 round: code-quality SHIP, compliance PASS §§1–10, test-engineer COVERED-WELL ×8 (e2e 36/36×3), adversarial 4 majors + 1 blocking + 5 minors fixed, design REJECT→fixed (tabs out, inspector scroll, groups, Profile header, referenceLang css, hero 500, lane geometry, unified footer, mobile stagger). Evidence ~19× `04r-c-r3-*` + a11y verification. Gates re-run green on the final tree. No aesthetic acceptance declared; no commits; no Phase 05.

## 13. Post-close changelog

- 2026-12-02 (post-close): maintainer-reported Custom-easing clip bug
  (mover vanished mid-flight under extreme overshoot Y=1.5 due to
  lane-level `overflow: hidden`) fixed by stage-level containment
  (`track` overflow visible; stage clips at its bounds). Regression
  e2e added (peak-excursion + `elementFromPoint` painted assertion +
  settle). Unit 17/122 PASS; lab e2e 20/20 PASS on chromium, firefox
  AND webkit (60/60 total); profile matrix 27/27 unchanged.
- 2026-12-02 (post-close #2): maintainer follow-up (mover leaking past
  Dest onto the time label) fixed structurally — easing movers now
  animate registered `@property --solaris-lab-p` 0→1 with the study
  easing while CSS maps
  `translateX(clamp(0, var(--p), 1) × distance)`: the mover can never
  leave [origin, dest] by construction; `--p` still overshoots at
  value level (live proof: `--p=1.29244` with mover pinned exactly at
  dest, `04r-c-evidence-custom-clamped.png`). Interrupt reads computed
  `--p`; reset/speed/reduced semantics preserved. E2e rewritten to the
  new contract (value-level overshoot + lane-bounds containment +
  exact settle); 60/60 PASS (20/20 × 3 browsers); unit 17/122 PASS.

## 14. Final report cross-reference (task §10/§17) and commit proposals

Fidelity to R2/R3: §3–§4 + design verdicts (§8 and §12). Behaviors: §4–§5.
Infrastructure used: §3. Justified divergences: §9. Resolved
pendencies: §7. Visual/temporal evidence: §9 (paths). Tests: §8–§9.
Independent verdicts: §8. Closing gates: §9. Git state: §1 + §10.
Commits: proposed below; no staging executed.

### Proposed commits (NOT executed — awaiting per-action authorization)

1. `feature(motion-lab): recompose Motion Lab as R2 Experience page`
   (motion-lab/ rewrite: tabs, inspector, bezier editor, seamless
   orbital, i18n ×3, specs incl. contract spec).
2. `test(e2e): cover R2 Motion Lab behaviors across browsers`
   (motion-lab.spec.ts 19 tests; motion-profiles.spec.ts 9 tests).
3. `docs(phase-04): record 04R-C integration, QA and evidence`
   (10-recovery-c.md, STATE.md, INDEX.md, captures).
4. `docs(design): reconcile callouts, motion rhythm and frontmatter roles`
   (DESIGN.md + D-DESIGN-002).
5. `chore(format): resolve isolated pre-existing drift; ignore scratch`
   (4 files --write; .prettierignore junk + frozen prototype).
6. `feature(motion-lab): integrate R3 refinement (Obsidian, timeline, overrides, export)`
   (journey mapping, hybrid timeline + multitrack, explicit local overrides, contextual export, Solaris component adoption, 8 gap tests, clamp removal fix, unified footer, Profile key; e2e 36/36×3, matrix 9/9, unit 18/133+).
7. `docs(phase-04): record R3 refinement, L3 re-review and closure evidence`
   (10-recovery-c.md §§12–14, STATE.md, INDEX.md, DECISIONS D-R3-001/D-04RC-R3-001, 04r-c-r3-\* captures).
