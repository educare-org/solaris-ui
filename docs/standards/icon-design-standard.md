# Solaris UI — Icon Design Standard

Status: proposed normative authority for iconographic decisions and criteria,
pending Product Owner approval. On integration into `develop`, this standard
governs how Solaris icons are built, preserved, refined, redesigned,
evaluated, and approved.

The future `solaris-iconography` skill references this standard instead of
duplicating it.

## Scope and authority

This document is the source of authority for artistic decisions and
iconographic criteria. It consolidates the decisions made by the Product Owner
and the effectively approved SVGs from the Iconography Pilot.

Distinguish this standard from adjacent documents:

- `docs/guides/icons.md` describes usage of the current implementation
  (`solaris-icon` inputs, registration, fallbacks). It does not govern
  artistic decisions.
- `docs/product/art-direction.md` states the approved product direction
  (Refined Precision). It does not define construction criteria.
- `docs/architecture/target-architecture.md` states the approved target
  direction (registry, Icon Studio, skills). It does not authorize
  implementation.
- The Design Lab pilot snapshot under
  `apps/design-lab/public/icon-candidates/` (historical reference, see its
  `README.md`). The permanent authoring location is
  `packages/icons/src/collection/`; see
  [Canonical assets and infrastructure](#canonical-assets-and-infrastructure).

Unless stated otherwise, every rule below applies to authored artwork, not to
renderer-level inputs of the current implementation. Renderer behavior is
described in `docs/guides/icons.md` and is not redefined here.

## Production, approved pattern, experimental, and target

Four layers must never be confused:

- **Current production:** built-in outline icons with generated
  Solid/Duotone overrides and a rounded-square fallback for missing art, as
  described in `docs/guides/icons.md`. The production renderer defaults to
  `stroke-width` 2 and keeps the outer stroke on fallback art. For the
  effective inventory, see `SOLARIS_ICONS_METADATA` and the registry, not
  manual counts.
- **Approved pattern:** this standard with the 42 pilot SVGs. Authored
  artwork uses `stroke-width` 1.75, predominantly round endings and joins,
  intentional variant availability, and real negative spaces. Production has
  not migrated to this pattern yet.
- **Experimental capabilities:** the Design Lab evaluation mechanisms
  (candidate parsing, file validation, rendered study views, optical
  preferences such as size, stroke width, duotone mode, secondary color,
  secondary opacity, and grid overlays). They evaluate artwork; the pilot
  authorship rules apply within the pilot evaluation (see section 7.3).
- **Approved target:** the icon registry, the Icon Development Toolkit, the
  `solaris-iconography` skill, external-icon contract evolution, the
  Showcase catalog rebuild, and Icon Studio, per
  `docs/architecture/target-architecture.md`. Direction only; no
  implementation is authorized by this standard.

Artificial fallback variants in production must never be claimed as variant
parity in the target system.

## 1. Iconographic personality

Solaris iconography follows Refined Precision: a balanced, refined, and
precise identity.

- **Immediate semantic recognition.** Every concept must read instantly at
  16px. Novelty never outweighs recognition.
- **Own geometries.** Lucide, SF Symbols, and Phosphor are conceptual
  references for balance and clarity. They are not authorized sources for
  copying; each Solaris drawing is its own geometry.
- **Perceptual consistency.** Icons feel like one family because they share
  grid discipline, weight, endings, optical corrections, and negative-space
  treatment — not because they share coordinates.
- **Quality over quantity.** A smaller collection of excellent icons is
  preferable to forced coverage. Variants and concepts exist only with
  intentional visual representation.
- **No artificial differentiation.** Solaris does not add decorative
  details to look different from other sets. Differences from external sets
  are consequences of Solaris geometry, never ornaments.
- **Preserve sufficient existing drawings.** Existing production drawings
  with sufficient quality are preserved literally (see
  [Preserve](#preserve)). A full collection review under this standard means
  every icon is reviewed against it — not that every coordinate is replaced.

## 2. Geometry and optical balance

### 2.1 Reference grid

- Reference viewBox: `0 0 24 24`. Every authored SVG uses exactly this
  viewBox on a single root `<svg>` element.
- Construction grid: 24 x 24 units.
- Optical reference area: approximately 20 x 20 units. This is an optical
  reference, not a universal obligation. Dense masses (lock body, security
  shield) and open strokes (chevron-down, right-arrow) legitimately occupy
  different bounds.
- Optical margins: strokes intentionally reach toward the grid margin where
  presence demands it (plus arms, x cross, right-arrow shaft), while compact
  masses keep breathing room (user head, notification clapper).

### 2.2 Three bounds that must not be confused

- **Element dimensions:** the `viewBox` and the CSS size. Identical for all
  icons.
- **Geometric bounds:** the path coordinates themselves.
- **Effectively painted bounds:** the region the artwork actually inks:
  geometry extended by stroke width, caps, joins, transforms, and any other
  geometrically relevant feature. Adding half the stroke width to each side
  is only a teaching approximation for simple straight strokes — caps,
  joins, curves, and transforms change the real extent.

Two SVGs with the same CSS size can present visibly different sizes because
their painted bounds differ. The search artwork demonstrates this: the lens
ring (`r="6.5"` at `stroke-width` 1.75) paints roughly from 3.9 to 17.6,
while the reinforced handle ends at 20.5 with a round cap that extends
further. Plus (`M12 5v14`, `M5 12h14`) reaches the optical margin on four
sides and therefore looks larger than the lock body at the same CSS size,
even though both are correct. Balance icons by painted presence, never by
coordinate equality; measure the rendered output when bounds matter.

### 2.3 Shape families

The collection covers circular, square, organic, linear, and diagonal
construction:

- **Circular:** search lens, user head, notification clapper dot, settings
  knobs.
- **Square:** lock body, calendar and folder masses, file-text paper.
- **Organic:** heart lobes, user shoulder curve, notification bell skirt.
- **Linear:** plus, download arrow and tray, trash slats, settings tracks,
  calendar hangers and rules.
- **Diagonal:** x cross, right-arrow head, home roof slopes.

Each family keeps the shared weight and endings of section 3; family
membership never justifies a different stroke width or cap style by itself.

### 2.4 Negative space and small sizes

Negative spaces are drawn, not leftovers: the home doorway, the calendar and
file-text knockouts, the trash slats, the lock shackle opening, and the
search lens interior are intentional voids that must survive every variant
and every size.

At reduced dimensions, preserve semantically relevant detail instead of
uniformly thinning the drawing: the notification clapper stays a filled dot
for legibility at 12px, and the user Solid keeps breathing room around a
slightly raised head. Every concept must stay clear at 12, 16, 20, 24, 32,
and 48px.

## 3. Weight and finish

- **Standard weight:** 1.75. All approved Outline artwork uses
  `stroke-width="1.75"` at the root.
- **Endings:** `stroke-linecap="round"`, predominantly.
- **Joins:** `stroke-linejoin="round"`, predominantly.
- **Justified optical exceptions only.** Exceptions require a visible
  optical reason documented in the artwork notes.

The canonical compensation reference is
[search outline](../../packages/icons/src/collection/search/outline.svg):

- Ring reference weight: 1.75.
- Handle weight: reinforced to approximately 2.25, as approved in the pilot
  asset.
- The handle joint starts at the outer ring edge so the round cap merges
  cleanly without visibly invading the lens.

The 2.25 handle value is a local compensation for that joint, not a
universal diagonal-stroke width. Never generalize it.

Experimental stroke-width adjustments must preserve intentional compensations
where applicable: changing the global weight must not flatten the search
handle reinforcement or equivalent documented corrections.

This standard does not establish a public customization contract for stroke
width or secondary color. Renderer-level inputs of the current implementation
are described in `docs/guides/icons.md`.

## 4. Variants

### 4.1 Outline

Outline is the primary variant of the collection. Every concept ships
Outline; no concept ships without it.

Criteria for Outline artwork:

- Consistent 1.75 weight across the drawing, except documented compensations.
- Clean contours with no redundant overlapping segments.
- Controlled proportions against the 20 x 20 optical reference.
- Predominantly round endings and joins.
- Internal details that survive at 12px (calendar day dots, file-text
  lines, settings knobs).
- Optical balance of painted presence, not coordinate symmetry.

### 4.2 Solid

Solid is an intentionally constructed visual mass coherent with Outline —
never an automatic fill. General iconography uses `currentColor`; fixed
colors simulating transparency or negative space are forbidden. Brand
artwork and justified semantic exceptions may carry their own colors under
section 8. All pilot assets follow this rule.

- **Intentional mass construction.** Each Solid is authored for its own
  weight distribution.
- **Coherence with Outline.** The Solid must be recognizable as the same
  concept at a glance.
- **Dedicated silhouettes when needed.** The user Solid raises and enlarges
  the head for breathing room; the notification Solid is a continuous mass
  with the rim slot removed.
- **Weight compensation.** Filled masses gain visual weight; compensate with
  spacing and voids rather than thinning outlines elsewhere.
- **Real negative spaces.** Voids are actual `evenodd` cutouts, never masks
  in the pilot assets: the home doorway, calendar knockouts, file-text
  voids, and trash slats.
- **Semantically relevant detail preserved.** The notification clapper stays
  a filled dot; the lock Solid keeps the shackle as a stroke because the
  opening is the meaning.

Approved references: home, user, and notification. The open voided doorway
of the home Solid was explicitly approved by the Product Owner and must be
preserved.

Do not force Solid versions for linear symbols when there is no visual or
semantic benefit: check, plus, x, chevron-down, and right-arrow are
intentionally Outline-only. Directional strokes gain fake weight, not
meaning, from filling.

### 4.3 Duotone

Approved principles for Duotone artwork:

- Monochromatic by default: the secondary layer is `currentColor` at
  reduced opacity.
- Possible future independent secondary color. Intended, not implemented;
  artwork must already isolate the secondary layer so the future control
  applies cleanly.
- Default secondary opacity of 20%.
- Intended customization from 0% to 100%. Artwork must stay coherent at
  100% secondary opacity: the secondary region must read as an integrated
  part of the silhouette, never as a leak or a patch.
- Primary definition preserved: the primary contour is always repainted at
  full opacity.
- Paint order coherent with the canonical SVG: the integrated secondary
  layer precedes the primary contour definition.
- No leaks: secondary paint must not extend beyond the primary silhouette.
- No involuntary gaps between secondary and primary layers.
- Integrated fill and intentional secondary regions only.

Two treatments were observed in the pilot and both remain approved:

- **Fill:** the secondary layer is an integrated silhouette fill using the
  same geometry as the primary contour. References: search lens disc,
  home body, folder body, security shield, lock body mass, calendar body
  panel, file-text paper mass, heart mass, user head and body, notification
  bell body.
- **Dim:** the secondary layer is stroked detail at independent opacity
  while the primary structure stays full. References: download tray stroke,
  settings slider tracks (knobs stay solid with primary rings), trash slat
  strokes.

Fill and Dim may coexist within one concept wherever each region is
intentional. The permanent requirement is the intentional identification
of primary and secondary regions, with correct paint order, geometry,
color, and opacity.

Do not establish the definitive representation of layers in the public
schema or the production renderer prematurely. The pilot convention
(`fill="currentColor"` with an opacity marker and `stroke="none"` for Fill;
unfilled strokes carrying `opacity` for Dim) is an evaluation convention,
not a schema contract.

### 4.4 Variant availability

A variant exists only with intentional visual representation.

- Outline is mandatory for every concept.
- Solid and Duotone are selective, per concept metadata.
- Search and download ship without Solid in the approved pilot pattern:
  a filled magnifier and a filled tray add no benefit.
- Never simulate a missing variant with artificial square, circular, or
  rectangular backgrounds. A Boxed concept may exist in the future as a
  semantically distinct icon subject to approval — never as a generated
  fallback.
- Production fallbacks (rounded-square knockout Solid fallback, background
  Duotone layer, interior detail art) are current implementation behavior
  described in `docs/guides/icons.md`. They are not approved artwork and
  must not be presented as variant coverage.
- This standard does not unilaterally define renderer behavior for a missing
  variant. Requested-but-absent variants remain renderer behavior owned by
  the public API contract, not by this document.

## 5. Intervention types

Classify by concept and, when needed, by variant: one contribution may
preserve Outline, redesign Solid, and refine Duotone. The four categories
are:

### Preserve

Literal reuse of the existing geometry.

Preserve coordinates, proportions, elements, internal details, and
geometrically relevant transforms. Only explicitly authorized attributes may
be adjusted (for example, root-level presentation defaults required by the
authorized pipeline). Preserve is never an inspiration for approximate
reconstruction: byte-equivalent geometry, modulo authorized attributes.

### Refine

Targeted changes to finish, proportion, optical compensation, or another
previously identified characteristic.

The proposal names each authorized change; every non-authorized
characteristic is preserved literally. Search (handle compensation) and
notification (enlarged presence) are the approved refine references.

### Redesign

New geometry for an existing concept, with demonstrated artistic, semantic,
or functional benefit.

Redesigns require human visual approval. Home and user are the approved
redesign references. Note the per-variant subtlety: the home Outline
preserves the original production geometry literally even though the concept
was classified as redesigned in the pilot — the redesign lives in the Solid
mass and the Duotone integration, not in every path.

### New

A concept that does not exist in the collection.

Before inclusion, verify possible duplicates, aliases, and related concepts.
Heart is the approved new-concept reference: symmetric lobes as mirrored
arcs meeting in a cusp, with no production counterpart at approval time.

These categories are applied through the contribution flow in section 9.
The definitive classification and metadata schema belongs to Icon
Infrastructure & DX and is not established here.

## 6. Canonical references

### 6.1 Pilot classification

| Concept      | Treatment  | Variants                | Canonical location                            |
| ------------ | ---------- | ----------------------- | --------------------------------------------- |
| settings     | preserved  | outline, solid, duotone | `packages/icons/src/collection/settings/`     |
| folder       | preserved  | outline, solid, duotone | `packages/icons/src/collection/folder/`       |
| calendar     | preserved  | outline, solid, duotone | `packages/icons/src/collection/calendar/`     |
| security     | preserved  | outline, solid, duotone | `packages/icons/src/collection/security/`     |
| lock         | preserved  | outline, solid, duotone | `packages/icons/src/collection/lock/`         |
| download     | preserved  | outline, duotone        | `packages/icons/src/collection/download/`     |
| plus         | preserved  | outline                 | `packages/icons/src/collection/plus/`         |
| check        | preserved  | outline                 | `packages/icons/src/collection/check/`        |
| x            | preserved  | outline                 | `packages/icons/src/collection/x/`            |
| chevron-down | preserved  | outline                 | `packages/icons/src/collection/chevron-down/` |
| right-arrow  | preserved  | outline                 | `packages/icons/src/collection/right-arrow/`  |
| trash        | preserved  | outline, solid, duotone | `packages/icons/src/collection/trash/`        |
| file-text    | preserved  | outline, solid, duotone | `packages/icons/src/collection/file-text/`    |
| search       | refined    | outline, duotone        | `packages/icons/src/collection/search/`       |
| notification | refined    | outline, solid, duotone | `packages/icons/src/collection/notification/` |
| home         | redesigned | outline, solid, duotone | `packages/icons/src/collection/home/`         |
| user         | redesigned | outline, solid, duotone | `packages/icons/src/collection/user/`         |
| heart        | new        | outline, solid, duotone | `packages/icons/src/collection/heart/`        |

Each concept directory holds its approved SVGs plus an adjacent `icon.json`
with the concept description, secondary-layer meaning, artwork notes,
provenance, treatment, and variant list. Counts: 18 concepts, 18 Outline,
11 Solid, 13 Duotone, 42 SVGs.

When a treatment needs per-variant description, state it explicitly, as the
home entry does: Outline preserves the original production geometry
literally, while the concept treatment is redesigned through its Solid mass
and Duotone integration.

Heart was approved as a new concept with no production counterpart at
approval time; it is an experimental pilot asset and its inclusion in the
public collection follows the authorized infrastructure, not this document.

### 6.2 Representative examples

Criteria live in sections 2–5; this section only indexes where to observe
them in the approved assets. Never redraw the examples:

- **Geometry:** plus and x show symmetric linear construction reaching the
  optical margin; chevron-down shows a minimal directional stroke.
- **Negative space:** home doorway, calendar knockouts, file-text fold and
  lines, trash slats, lock shackle opening (see section 2.4).
- **Optical compensation:** search handle (2.25 against the 1.75 ring, joint
  at the outer ring edge; see section 3).
- **Organic silhouettes:** heart lobes, user shoulder curve, notification
  bell skirt.
- **Cross-variant consistency:** folder body fill under the primary contour;
  security shield mass shared by Solid and Duotone; user head raised in
  Solid with Duotone fills integrated under the primary contours.
- **Duotone treatments:** Fill and Dim instances are defined in section
  4.3 — observe Fill in home and folder, Dim in download and settings.
- **Intentional absence of variants:** see sections 4.2 and 4.4.
- **Geometric preservation:** see Preserve in section 5; real `evenodd`
  voids where Solids require them (see sections 4.2 and 7.1).

Use direct references to the approved assets or representations derived
automatically from them. Do not create a second authoring collection and do
not redraw the examples.

### Canonical assets and infrastructure

Canonical artistic authority lives in `packages/icons/src/collection/` (one
directory per concept). The C.2 integration relocated the 42 approved pilot
drawings there, preserving geometry, paint order, colors, opacities, and
optical compensations; the only delta is `data-layer` / `data-treatment`
markup on the 13 approved Duotone secondaries (Fill or Dim), which is
semantic, not geometric. The pilot directory
(`apps/design-lab/public/icon-candidates/`) is retained as a read-only
historical snapshot (see its `README.md`) and must not become a second
editable source.

## 7. SVG integrity and security

Three scopes apply. Do not read one scope as the other, and do not turn
current or experimental limitations into universal authorship bans.

### 7.1 Permanent authorship and security requirements

Authored SVGs must be valid and directly editable:

- A single root `<svg>` element with exactly `viewBox="0 0 24 24"`.
- No active content: no scripts, event-handler attributes, animation
  elements, foreign objects, embedded documents, links, images, text
  elements, or style attributes.
- Declarative markup only: no browser globals, no direct DOM access, SSR
  compatible.
- Authorship-to-render fidelity: inner markup must survive its rendering
  pipeline unchanged. Sanitizer-dropped content is an integrity failure,
  not a rendering quirk.
- Instance isolation: repeated instances of the same icon must not
  interfere with each other. Shared mutable references are forbidden.
- Intentional paint order, geometry, color, and opacity of primary and
  secondary regions.
- Real voids for knockouts and doorways; flat masses without voids use
  plain fills. `evenodd` applies only where voids exist — never as an
  indiscriminate conversion.
- Provenance recorded in adjacent metadata. Licensing follows project
  policy and is not defined here.

Existing security mechanisms are preserved and never weakened to
accommodate artwork.

### 7.2 Current production renderer constraints

The production icon sanitizer enforces its own allow-list
(`g`, `mask`, `path`, `circle`, `rect`, `line`, `polyline`, `polygon`,
`ellipse`; paint, geometry, opacity, and transform attributes) and drops
everything else, including `use` references and unsafe values. Authored
artwork intended for the current pipeline must pass that sanitizer
unchanged.

Current permissions are not authorship endorsements: the fact that the
renderer tolerates `mask` or `id` attributes does not make them approved
artwork. No new elements or attributes are authorized in the sanitizer by
this standard, and no mask, clip, or identifier support is implemented
here.

### 7.3 Experimental Design Lab constraints

The pilot evaluation applies stricter authorship rules within its own
scope:

- Id-free artwork: no `id` attributes, keeping repeated instances
  collision-free.
- No masks while authorship stays id-free; no `<use>` and no `url()`
  references to external shapes or paint servers.
- Outline keeps every layer at full opacity; Solid uses flat fills without
  opacity layers; Duotone marks at least one secondary shape with an
  opacity marker.
- No container mixing primary and secondary descendants.

These rules constrain the pilot evaluation, not all future authorship.
Future infrastructure evaluates additional resources — masks, clips,
internal references, identifiers — on evidence of need, subject to
security, SSR compatibility, instance isolation, and fidelity.

## 8. Accessibility and contextual use

- **Decorative versus semantic.** Icons are decorative by default
  (`aria-hidden`, presentational role) when surrounding text already conveys
  the meaning. Semantic icons opt out explicitly with a real accessible name
  and `role="img"`.
- **Accessible names.** Names must be translatable through the project i18n
  contracts. Literal-only labels are a current-implementation limitation
  tracked alongside `docs/guides/icons.md`, not a pattern to extend.
- **Use with text.** Prefer icon plus visible label for actions whose
  meaning benefits from redundancy.
- **Icon-only actions.** Icon-only controls always carry an accessible label
  (see `docs/standards/accessibility-standard.md`). The icon itself stays
  decorative when the control owns the label.
- **Contextual contrast.** Icons are graphical objects subject to the 3:1
  contrast requirement. Verify the icon color against its actual background
  in each usage context.
- **Light, Dark, and high contrast.** Monochrome `currentColor` artwork
  inherits context colors and adapts across modes. High-contrast overrides
  apply as defined by the token system.
- **Own colors when justified.** Brand artwork and justified semantic
  exceptions may carry their own colors, following the existing brand-icon
  precedent — never a per-icon palette habit, and never fixed colors
  simulating transparency or negative space.
- **Clarity across sizes.** Validate 12, 16, 20, 24, 32, and 48px from the
  rendered output, not from coordinates.
- **Compact controls and foundations.** Instrument Sans (interface) and
  IBM Plex Mono (technical content) are the approved type direction; 14px
  base text is the approved experimental reference; 28px compact controls
  are an experimental reference subject to per-component validation and
  accessibility requirements. Foundations Integration is future
  implementation. Current shipped typography and contracts in production
  are unchanged and described in the theme customization guide.
- **Visual size versus interactive area.** Icon size is not control size. A
  24px optical icon inside a compact control still requires the documented
  hit area (44px target, 24px floor) or a deliberate documented exception
  per `docs/standards/accessibility-standard.md`.

This section states the visual pattern. Public capabilities of the current
implementation (inputs, key-based labels, animated icons) are described in
`docs/guides/icons.md`.

## 9. Contribution experience

Intended flow for human and AI contributors, through the same process:

1. Consult this standard.
2. Locate existing concepts and check duplicates, aliases, and related
   concepts.
3. Declare the intervention type per concept and, when needed, per variant
   (Preserve, Refine, Redesign, New; see section 5).
4. Select canonical references from section 6.
5. Build or change the SVGs.
6. Justify each shipped variant; omit variants without benefit.
7. Validate integrity and geometry against sections 2, 3, and 7.
8. Inspect the rendered drawings at all required sizes and modes.
9. Submit for mandatory human approval. AI reviewers cannot grant artistic
   approval.
10. Integrate through the authorized infrastructure only.

Strategic decisions already approved for the definitive workflow:

- Per-icon organization.
- Editable SVG as the canonical authorship source.
- Adjacent metadata (concept, secondary meaning, notes, provenance,
  treatment, variants); redundant information inferred automatically,
  never duplicated by hand.
- A single authorship source.
- Human and AI contributors follow the same process.
- Mandatory human approval before integration.

Distinguish the current contribution flow (collection in
`packages/icons/src/collection/`, compiler and projection in
`tools/icons/` with `pnpm icons:build`, independent artifacts in
`packages/icons/src/generated/`, Angular registry in
`packages/angular/src/lib/services/icon/icons/generated/`, guide-based
usage) from the intended flow above. Document no fictitious commands as
available tooling, and implement no toolkit in this standard. The
pipeline reference is infrastructure location only; artistic authority
stays in this document.

## 10. Acceptance criteria

### 10.1 Automatable criteria

Permanent criteria (section 7.1):

- Exact `0 0 24 24` viewBox on a single root element.
- Valid, directly editable SVG structure with at least one shape element.
- No active content; declarative SSR-safe markup.
- Instance isolation: no shared mutable references.
- Intentional primary and secondary regions with correct paint order,
  geometry, color, and opacity.
- `evenodd` only where voids exist.
- Adjacent metadata present with concept, notes, provenance, treatment, and
  variant list.
- Declared variants match shipped files; Outline always present.
- Geometric bounds inside the construction grid.
- Preserve interventions: structural fidelity of every non-authorized
  characteristic.

Current-scope criteria (sections 7.2–7.3):

- Inner markup passes the production sanitizer unchanged.
- Attributes consistent with the pilot pattern: standard weight, round
  endings and joins, opacity markers only on secondary layers.
- Pilot authorship rules where the pilot pipeline applies: id-free
  artwork, no masks, no `<use>`, no `url()` references, per-variant
  opacity discipline, no mixed containers.

### 10.2 Criteria requiring human evaluation

- Identity: the drawing feels Solaris under Refined Precision.
- Immediate semantic recognition.
- Optical balance and visual weight across the family.
- Proportions against the optical reference area.
- Curve quality: arcs, shoulders, skirts, and cusps without kinks or
  flat spots.
- Negative spaces intentional and clean at every size.
- Coherence across shipped variants of the same concept.
- Integration with real interfaces, modes, and densities.
- Clarity at reduced dimensions, verified from rendered output.

Automated validation never replaces artistic approval. A fully passing
checklist without human approval is not an approved icon.

## 11. Future evolution

The following are approved direction, not implementation. Each item is
owned by its strategic document; this standard only records the alignment
so contributions do not over-plan deliveries:

- Icon Infrastructure & DX and the Icon Development Toolkit
  (`docs/architecture/target-architecture.md`).
- The `solaris-iconography` skill, referencing this standard
  (`docs/engineering/operating-model.md` skill collection).
- Complete and selective registration of icons, presets, and metadata
  (`docs/architecture/target-architecture.md`).
- Evolution of contracts for external icons with consistent rendering
  capabilities (`docs/architecture/target-architecture.md`,
  `docs/product/art-direction.md`).
- Full rebuild of the Showcase icon catalog on the approved pattern.
- Progressive review of the collection (see section 1).
- Icon Studio: Explore, Customize, and Create
  (`docs/architecture/target-architecture.md`).
- Optional Motion integration for generic and semantic icon animation
  (`docs/product/art-direction.md`,
  `docs/architecture/target-architecture.md`).

## References

- Current implementation usage: `docs/guides/icons.md`.
- Artistic direction: `docs/product/art-direction.md`.
- Target architecture: `docs/architecture/target-architecture.md`.
- Accessibility: `docs/standards/accessibility-standard.md`.
- Operating model and skills: `docs/engineering/operating-model.md`.
- Security baseline: `docs/engineering/security-baseline.md`.
- Canonical artwork: `packages/icons/src/collection/`
  (227 concepts; historical pilot snapshot in
  `apps/design-lab/public/icon-candidates/` — 18 concepts, 42 SVGs, adjacent
  `icon.json` metadata, see its `README.md`).
- Experimental evaluation mechanisms:
  `apps/design-lab/src/app/iconography/` (candidate parsing, file
  validation, study views, optical preferences).
