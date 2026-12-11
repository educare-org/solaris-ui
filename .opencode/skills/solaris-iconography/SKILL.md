---
name: solaris-iconography
description: Contribute, review, or consume Solaris icons through the Contribution Toolkit with mandatory human artistic approval.
---

# Solaris Iconography

Use this skill when creating, importing, editing, or reviewing a Solaris icon concept or variant, or when consulting the collection for component work. It references the authorities; it never replaces them.

## When to use

- Author a new concept, refine or redesign an existing concept, or add an intentional Solid or Duotone variant.
- Review icon artwork, verify approval state, or gate a contribution.
- Look up an existing icon before using it in a component.

## When not to use

- Renderer behavior, registration, inputs, or fallbacks: see `docs/guides/icons.md`.
- Custom one-off icons via `provideSolaris({ icons: { extraIcons } })`: consumer code, not collection authorship.
- Registry evolution, Showcase catalog rebuild, or Icon Studio: approved target direction in `docs/architecture/target-architecture.md`, not authorized here.
- Never use this skill to bypass human artistic approval.

## Authorities

- Artistic decisions and criteria: `docs/standards/icon-design-standard.md` (Refined Precision; grid, weight, variants, §5 intervention types, §10 acceptance).
- Authoring source of truth and Toolkit behavior: `packages/icons/README.md` (layout, `icon.json`, compiler, artifacts, review, preview, gate).
- Usage contract only: `docs/guides/icons.md`.
- Discovery: skills resolve by `name`/`description` from `.opencode/skills/*/SKILL.md`; no registry edit is needed. The Lead Developer invokes this skill; the Design Reviewer assesses rendered evidence and recommends without approving art or editing sources. No agent, model, or permission changes belong here.

## Workflow: discover first

1. Check for duplicates before any `new`: `pnpm icons:inspect <name>` (or `--json` for agents), plus aliases, per-locale `description`/`keywords`, and `solaris-icons.search.<locale>.json` / `solaris-icons.variants.json` for related concepts.
2. Declare the intervention per concept and per variant when mixed (`Preserve | Refine | Redesign | New`, per Icon Design Standard §5). One contribution may preserve Outline while redesigning Solid.
3. Select canonical references from the standard §6; never redraw examples into a second collection.

## Workflow: author

1. Create: `pnpm icons:new <name>`, `pnpm icons:new <name> --from ./art.svg`, `pnpm icons:new <name> --variant solid|duotone [--from ./art.svg]`. Outline is the default. Scaffolds ship incomplete `icon.json` and empty geometry that intentionally fail validation.
2. Imported SVGs are validated and written byte-identically, never normalized silently. The command never overwrites and leaves no partial concept on failure.
3. Edit existing SVGs directly for refine or redesign; adding a variant preserves metadata and shipped files.
4. Justify every shipped variant and omit variants without visual or semantic benefit. Outline is mandatory for every concept; Solid and Duotone ship only when artistically pertinent (linear symbols such as check, plus, x, chevron-down, and right-arrow stay Outline-only).
5. Follow Refined Precision: `0 0 24 24` viewBox, 1.75 weight with round finish except documented optical compensation, 20-unit optical reference, painted-presence balance, intentional negative spaces, clarity at 12–48px verified from rendered output, never from coordinates.
6. Declare Duotone layers explicitly with `data-layer="primary | secondary"` and `data-treatment="fill | dim"` (required on every explicit secondary, forbidden elsewhere). Keep secondary-before-primary paint order, no leaks beyond the silhouette, no involuntary gaps, and coherence from 0–100% secondary opacity. Fill repaints the primary contour; Dim keeps stroked detail at independent opacity.
7. Complete trilingual metadata: `categories`, `description` and `keywords` in exactly `en-US`, `pt-BR`, `es-419`, plus factual `provenance` (`"unknown"` unless per-concept evidence exists). Never invent authorship, ownership, or licensing. Keep `legacy` verbatim while it exists.
8. Preserve SVG security guarantees: single root, strict allow-list, no scripts, handlers, animation, foreign objects, embedded documents, links, images, text, or style attributes; self-contained internal references; instance isolation. Never weaken the sanitizer to accommodate artwork. Do not add `data-layer` markup to shipped legacy files.
9. Distinguish availability from `icons:inspect`: `dedicated` is authored art, `synthetic` is pipeline derivation (never approved, never presented as art), `absent` has no art (renderer fallbacks are resolution behavior, never coverage).

## Workflow: consume only

- Read-only lookup: `pnpm icons:inspect <name>`, availability, `viewBox`, root presentation, semantics provenance, and derived review state. Check `SOLARIS_ICONS_METADATA` or the registry (`hasIcon`) for runtime availability.
- Decorative by default; semantic use needs an explicit label through the i18n contracts. See `docs/guides/icons.md`. Do not author, approve, or reinterpret variants from consumption.

## Mandatory contribution flow

Run in order with the implemented syntax (`--help` on every command; `--json` on `check`/`inspect`/`review`/`preview`/`gate` for agents). Do not invent flags. `--collection` is a testing override; use the canonical collection.

```sh
pnpm icons:inspect <name>
pnpm icons:new <name> [--from ./art.svg] [--variant solid|duotone]
pnpm icons:check <name> --strict [--json]
pnpm icons:preview <name> [--output <path.html>]
pnpm icons:review <name> [--json]
pnpm icons:review <name> --approve --identity <fingerprint> [--variant <variant>] [--accept-warnings]
pnpm icons:build
pnpm icons:gate [--base <ref>] [--json]
node tools/scripts/check-generated.mjs
```

- `icons:check --strict` adds new-contribution conformance plus the §10.2 human-review checklist. New art must clear every error; every finding still requires a human decision. Legacy diagnostics on unmodified concepts are informational: unchanged legacies stay grandfathered by compiler fidelity plus pipeline-output agreement.
- `icons:preview` renders validated compiler art only (dedicated/synthetic/absent labeled; 12–64px with 20px included; light/dark/contrast; optical grid; Fill vs Dim controls on authored layers only). The page cannot approve or modify files.
- `icons:review` query is immutable and shows state (`legacy | unreviewed | reviewed | review-required`), per-variant identities, and the fingerprint of the inspected version. Approval pins the SHA-256 art identity of the reviewed version.
- `icons:build` regenerates artifacts deterministically; `check-generated.mjs` gates synchronization byte-for-byte.
- `icons:gate` compares art identities and dedicated availability between worktree and base (`--base` wins, else CI event base, else `origin/develop`, else `develop`). New or artistically modified concepts need strict clearance plus matching approval; removals always block for an explicit Product Owner decision. The gate never modifies files and never approves.

## Approval rules

- Visual evidence of the original art plus the matching fingerprint is required before any approval.
- Technical validation never equals artistic approval: `exit 0`, `ok true`, and `requiresHumanDecision true` coexist; warnings and human-review items block auto-merge exactly like errors.
- Never record approval without explicit human authorization. Never auto-approve concepts or variants, never batch-approve, and never treat the CLI record as authenticating the approver. Final artistic approval belongs exclusively to the Product Owner (human); every merge stays subject to human PR review.
- After approval, any art or availability change yields `review-required` on the touched variants while untouched approvals stand; descriptive-only or formatting-equivalent changes pass on integrity. A fingerprint mismatch refuses approval: re-inspect, re-preview, and re-review.
- The Design Reviewer evaluates rendered output and recommends; it cannot grant approval or edit sources.

## Checks

- Structure: frontmatter `name`/`description`, concise actionable guidance, no duplicated standard or Toolkit text.
- References resolve to the authorities above; commands match `--help` output.
- `pnpm check:docs`, formatting (`prettier --check`), and `git diff --check` clean.
- No full `verify`, coverage, E2E, or SonarQube for documentation-only changes.
- Demonstrate without touching the collection: read-only `inspect`/`check --strict`/`review` query plus a `--output` preview outside the collection.

## Never

- Modify SVGs, `icon.json`, compiler, Toolkit, renderer, registry, generated artifacts, or public contracts from this skill.
- Invent commands, flags, variants, metadata, provenance, or layer semantics.
- Present synthetic or fallback rendering as dedicated art, or claim variant parity from production fallbacks.
- Weaken security, add unapproved elements or attributes, or reorganize paint order and grouping to satisfy tooling.
- Commit, merge, or push without explicit owner authorization for that action.
