import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { checkEmptyArtworks } from './icons-check.mjs';
import { checkNewContribution } from './icon-conformance.mjs';
import { CliUsageError, IconValidationError } from './icon-cli-shared.mjs';
import { ALLOWED_TAGS } from './icon-source.mjs';
import {
  compileReviewTarget,
  conceptIdentities,
  reviewViewForConcept,
  tryLoadRegistry,
} from './icon-review.mjs';
import { conceptFingerprint, variantFingerprint } from './icon-identity.mjs';

/**
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconConcept} IconConcept
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconSvgNode} IconNode
 * @typedef {import('../../packages/icons/src/model/index.js').SolarisIconVariantArtwork} IconArtwork
 */

export const PREVIEW_SIZES = [12, 16, 20, 24, 32, 48, 64];

const CONTAINER_TAGS = new Set(['g', 'mask']);

const PROP_TO_ATTR = /** @type {Record<string, string>} */ ({
  fillRule: 'fill-rule',
  clipRule: 'clip-rule',
  fillOpacity: 'fill-opacity',
  strokeWidth: 'stroke-width',
  strokeLinecap: 'stroke-linecap',
  strokeLinejoin: 'stroke-linejoin',
  strokeOpacity: 'stroke-opacity',
});

const KNOWN_PROPS = new Set([
  'id',
  'mask',
  'd',
  'points',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'width',
  'height',
  'fill',
  'fillRule',
  'fillOpacity',
  'clipRule',
  'stroke',
  'strokeWidth',
  'strokeLinecap',
  'strokeLinejoin',
  'strokeOpacity',
  'opacity',
  'transform',
]);

/**
 * @param {string} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * @param {string | number} value
 * @returns {string}
 */
function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Serializes one compiled node back to SVG markup. Tags and attributes are
 * re-checked against the shared allow-list, so only validated geometry can
 * reach the page: nothing executable survives the compiler, and nothing
 * new is emitted here. Explicit authoring semantics round-trip as
 * data-layer/data-treatment (compiler input vocabulary, inert for
 * rendering); the preview-only data-sx hook drives secondary styling and
 * is stripped before any recompilation. Primary nodes and
 * legacy-unconfirmed artwork carry no hook, and the page disables
 * secondary controls for them.
 *
 * Instance keys namespace internal id references (`id`, `url(#…)`) so
 * repeated instances on one page never share identifiers: each
 * `url(#…)` resolves inside its own SVG. Geometry, presentation, and
 * semantics are untouched, and the empty key reproduces the canonical
 * serialization used by the fidelity tests.
 *
 * @param {IconNode} node
 * @param {string} [instanceKey]
 * @returns {string}
 */
export function serializeNode(node, instanceKey) {
  if (!ALLOWED_TAGS.has(node.tag)) {
    throw new Error(`cannot preview disallowed tag <${node.tag}>`);
  }
  const suffix =
    instanceKey === undefined || instanceKey === '' ? '' : `-${instanceKey}`;
  const record = /** @type {Record<string, string | number>} */ (
    /** @type {unknown} */ (node.attrs)
  );
  let attrs = '';
  for (const key of Object.keys(record).sort()) {
    if (!KNOWN_PROPS.has(key)) {
      throw new Error(`cannot preview disallowed attribute ${key}`);
    }
    let value = record[key];
    if (value === undefined) continue;
    const name = /** @type {string} */ (
      /** @type {unknown} */ (PROP_TO_ATTR[key] ?? key)
    );
    if (name === 'id' && suffix !== '') {
      value = `${String(value)}${suffix}`;
    } else if (
      (name === 'mask' || name === 'fill' || name === 'stroke') &&
      typeof value === 'string' &&
      suffix !== ''
    ) {
      value = value.replace(/url\(#([^)]+)\)/gi, `url(#$1${suffix})`);
    }
    attrs += ` ${name}="${escapeAttr(value)}"`;
  }
  if (node.semantics !== undefined) {
    const role = node.semantics.role;
    if (role !== 'primary' && role !== 'secondary') {
      throw new Error(`cannot preview unknown layer role ${role}`);
    }
    if (role === 'secondary') {
      const treatment = node.semantics.treatment;
      if (treatment !== 'fill' && treatment !== 'dim') {
        throw new Error(
          `cannot preview unknown secondary treatment ${treatment}`,
        );
      }
      attrs += ` data-layer="secondary" data-treatment="${escapeAttr(treatment)}" data-sx="${escapeAttr(treatment)}"`;
    } else {
      attrs += ' data-layer="primary"';
    }
  }
  const children = node.children
    .map((child) => serializeNode(child, instanceKey))
    .join('');
  if (children === '') return `<${node.tag}${attrs}/>`;
  if (!CONTAINER_TAGS.has(node.tag)) {
    throw new Error(`cannot preview non-container <${node.tag}> with children`);
  }
  return `<${node.tag}${attrs}>${children}</${node.tag}>`;
}

/**
 * @param {IconArtwork} artwork
 * @returns {string}
 */
function serializeRootAttrs(artwork) {
  const presentation = /** @type {Record<string, string | number>} */ (
    /** @type {unknown} */ (artwork.rootPresentation)
  );
  let attrs = ` viewBox="${escapeAttr(artwork.viewBox)}"`;
  for (const key of Object.keys(presentation).sort()) {
    const value = presentation[key];
    if (value === undefined) continue;
    const name = /** @type {string} */ (
      /** @type {unknown} */ (PROP_TO_ATTR[key] ?? key)
    );
    if (!KNOWN_PROPS.has(key)) {
      throw new Error(`cannot preview disallowed root attribute ${key}`);
    }
    attrs += ` ${name}="${escapeAttr(value)}"`;
  }
  return attrs;
}

/**
 * Full standalone SVG document for one compiled variant artwork, faithful
 * to the compiled representation: viewBox, root presentation, geometry,
 * hierarchy, and paint order are preserved byte-for-byte in meaning.
 * An instance key namespaces internal id references for pages that render
 * the same artwork repeatedly; the empty key reproduces the canonical
 * serialization.
 *
 * @param {string} name
 * @param {string} variant
 * @param {IconArtwork} artwork
 * @param {string} [instanceKey]
 * @returns {string}
 */
export function serializeArtworkSvg(name, variant, artwork, instanceKey) {
  const suffix = instanceKey === undefined ? '' : instanceKey;
  return `<svg xmlns="http://www.w3.org/2000/svg"${serializeRootAttrs(artwork)}>${artwork.nodes.map((node) => serializeNode(node, suffix)).join('')}</svg><!-- ${escapeHtml(name)}/${escapeHtml(variant)} -->`;
}

/**
 * @typedef {object} PreviewVariant
 * @property {'dedicated' | 'synthetic' | 'absent'} status
 * @property {string | null} svg
 * @property {Record<number, string> | null} instances
 * @property {string | null} identity
 * @property {string | null} fingerprint
 * @property {string | null} viewBox
 * @property {Record<string, string | number> | null} rootPresentation
 * @property {string | null} semanticsProvenance
 * @property {boolean} approved
 */

/**
 * @typedef {object} PreviewModel
 * @property {string} name
 * @property {Record<string, unknown>} metadata
 * @property {string} fingerprint
 * @property {{ state: string, approvedVariants: string[] } | null} review
 * @property {Record<'outline' | 'solid' | 'duotone', PreviewVariant>} variants
 * @property {Array<{ severity: string, rule: string, variant?: string, file?: string, detail: string }>} findings
 * @property {{ errors: number, warnings: number, humanReview: number }} counts
 */

/**
 * Builds the self-contained preview page. No external dependencies, no
 * network, no executable content from sources: metadata is escaped,
 * artwork comes only from validated compiler output re-checked against the
 * allow-list at emission time, and the page cannot approve, run commands,
 * or modify files.
 *
 * @param {PreviewModel} model
 * @returns {string}
 */
export function buildPreviewHtml(model) {
  const hasSecondary = Object.values(model.variants).some(
    (info) => info.svg !== null && info.svg.includes('data-sx='),
  );
  const lines = [];
  lines.push('<!DOCTYPE html>');
  lines.push('<html lang="en" data-theme="light">');
  lines.push('<head>');
  lines.push('<meta charset="utf-8">');
  lines.push(
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
  );
  lines.push(`<title>Icon preview — ${escapeHtml(model.name)}</title>`);
  lines.push('<style>');
  lines.push(CSS);
  lines.push('</style>');
  lines.push('</head>');
  lines.push('<body>');
  lines.push(
    `<header class="bar"><div><h1>Icon preview — <code>${escapeHtml(model.name)}</code></h1>`,
  );
  lines.push(
    '<p class="note">Source-art preview: validates authored geometry from the icon compiler. It is not a validation of the real Angular component.</p></div>',
  );
  lines.push(
    `<div class="state">${escapeHtml(reviewLabel(model.review))}</div>`,
  );
  lines.push('</header>');

  lines.push('<section class="toolbar" aria-label="Preview controls">');
  lines.push(
    '<fieldset class="group"><legend>Theme</legend>' +
      '<label><input type="radio" name="theme" value="light" checked> Light</label>' +
      '<label><input type="radio" name="theme" value="dark"> Dark</label>' +
      '<label><input type="radio" name="theme" value="contrast"> Contrast</label></fieldset>',
  );
  lines.push(
    '<div class="group"><label><input type="checkbox" id="grid"> Optical grid + viewBox</label></div>',
  );
  lines.push(
    '<div class="group"><label>Primary <input type="color" id="primary" value="#111111"></label>' +
      `<label>Secondary <input type="color" id="secondary" value="#b5451b"${hasSecondary ? '' : ' disabled'}></label>` +
      `<label><input type="checkbox" id="customSecondary"${hasSecondary ? '' : ' disabled'}> Customize secondary</label>` +
      `<label>Opacity <input type="range" id="secondaryOpacity" min="0" max="100" value="20"${hasSecondary ? '' : ' disabled'}> <span id="secondaryOpacityValue">20%</span></label>` +
      '<button type="button" id="restore">Restore original</button>' +
      '<span class="badge" id="customBadge" hidden>experimental customization — not approved art</span></div>',
  );
  if (!hasSecondary) {
    lines.push(
      '<p class="note">Secondary controls are disabled: no authored secondary layer exists (legacy-unconfirmed artwork carries no invented semantics).</p>',
    );
  }
  lines.push('</section>');

  lines.push('<section aria-label="Variants">');
  for (const variant of ['outline', 'solid', 'duotone']) {
    lines.push(variantCard(model, variant));
  }
  lines.push('</section>');

  lines.push('<section aria-label="Metadata">');
  lines.push('<h2>Metadata</h2>');
  lines.push(metadataHtml(model.metadata));
  lines.push('</section>');

  lines.push('<section aria-label="Review and diagnostics">');
  lines.push('<h2>Review &amp; diagnostics</h2>');
  lines.push(reviewHtml(model));
  lines.push('</section>');

  lines.push(
    `<footer>Generated offline by tools/icons. Algorithm ${escapeHtml('solaris-art-identity/1')} · Icon Design Standard · No approvals can be recorded from this page.</footer>`,
  );
  lines.push('<script>');
  lines.push(JS);
  lines.push('</script>');
  lines.push('</body>');
  lines.push('</html>');
  return `${lines.join('\n')}\n`;
}

/**
 * @param {{ state: string, approvedVariants: string[] } | null} review
 * @returns {string}
 */
function reviewLabel(review) {
  if (review === null) return 'Review: unavailable (no review registry)';
  if (review.state === 'reviewed')
    return `Review: reviewed (${review.approvedVariants.join(', ')})`;
  if (review.state === 'review-required') return 'Review: review-required';
  if (review.state === 'legacy') return 'Review: legacy';
  return 'Review: unreviewed';
}

/**
 * @param {PreviewModel} model
 * @param {string} variant
 * @returns {string}
 */
function variantCard(model, variant) {
  const info =
    model.variants[/** @type {'outline' | 'solid' | 'duotone'} */ (variant)];
  const safeVariant = escapeHtml(variant);
  const parts = [`<section class="card" data-variant="${safeVariant}">`];
  parts.push(
    `<h2>${safeVariant} <span class="badge">${escapeHtml(info.status)}</span></h2>`,
  );
  if (info.status !== 'dedicated' || info.svg === null) {
    parts.push(
      info.status === 'synthetic'
        ? '<p class="note">Synthetic derivation, not authored art: intentional coverage is governed by the Icon Design Standard. Anything not dedicated is never presented as available art.</p>'
        : '<p class="note">Not authored for this concept.</p>',
    );
    parts.push('</section>');
    return parts.join('\n');
  }
  parts.push(
    `<p class="meta">viewBox <code>${escapeHtml(info.viewBox ?? '')}</code> · semantics <code>${escapeHtml(info.semanticsProvenance ?? '')}</code> · approved <code>${info.approved ? 'yes' : 'no'}</code></p>`,
  );
  parts.push(
    `<p class="meta">identity <code>${escapeHtml(info.identity ?? '')}</code></p>`,
  );
  parts.push('<div class="sizes">');
  for (const size of PREVIEW_SIZES) {
    const instance = info.instances?.[size] ?? /** @type {string} */ (info.svg);
    parts.push(
      `<figure class="cell"><div class="art" style="width:${size}px;height:${size}px">${instance}</div><figcaption>${size}px</figcaption></figure>`,
    );
  }
  parts.push('</div>');
  parts.push('</section>');
  return parts.join('\n');
}

/**
 * @param {Record<string, unknown>} metadata
 * @returns {string}
 */
function metadataHtml(metadata) {
  const lines = [];
  const text = (/** @type {unknown} */ value) =>
    typeof value === 'string' && value.length > 0
      ? escapeHtml(value)
      : '<em>(empty)</em>';
  const list = (/** @type {unknown} */ value) =>
    Array.isArray(value) && value.length > 0
      ? value
          .map((item) => `<code>${escapeHtml(String(item))}</code>`)
          .join(' ')
      : '<em>(none)</em>';
  const categories = metadata['categories'];
  lines.push(`<p>Categories: ${list(categories)}</p>`);
  for (const locale of ['en-US', 'pt-BR', 'es-419']) {
    const description = /** @type {Record<string, unknown>} */ (
      metadata['description'] ?? {}
    );
    const keywords = /** @type {Record<string, unknown>} */ (
      metadata['keywords'] ?? {}
    );
    lines.push(`<h3>${locale}</h3>`);
    lines.push(`<p>${text(description[locale])}</p>`);
    lines.push(`<p>Keywords: ${list(keywords[locale])}</p>`);
  }
  const aliases = metadata['aliases'];
  lines.push(
    `<p>Aliases: ${aliases === undefined ? '<em>(none)</em>' : list(aliases)}</p>`,
  );
  lines.push(`<p>Provenance: ${text(metadata['provenance'])}</p>`);
  if (typeof metadata['artworkNotes'] === 'string') {
    lines.push(`<p>Artwork notes: ${escapeHtml(metadata['artworkNotes'])}</p>`);
  }
  return lines.join('\n');
}

/**
 * @param {PreviewModel} model
 * @returns {string}
 */
function reviewHtml(model) {
  const lines = [];
  lines.push(`<p>${escapeHtml(reviewLabel(model.review))}</p>`);
  lines.push(
    `<p>Concept fingerprint: <code>${escapeHtml(model.fingerprint)}</code></p>`,
  );
  lines.push(
    '<p>To record an approval, inspect then approve the exact version shown here. The page below cannot approve anything.</p>',
  );
  lines.push(
    `<p><input class="copy" readonly aria-label="Copyable approval command" value="pnpm icons:review ${escapeAttr(model.name)} --approve --identity ${escapeAttr(model.fingerprint)}" onclick="this.select()"></p>`,
  );
  for (const variant of ['outline', 'solid', 'duotone']) {
    const info =
      model.variants[/** @type {'outline' | 'solid' | 'duotone'} */ (variant)];
    if (info.status !== 'dedicated' || info.fingerprint === null) continue;
    lines.push(
      `<p><input class="copy" readonly aria-label="Copyable variant approval command" value="pnpm icons:review ${escapeAttr(model.name)} --approve --variant ${variant} --identity ${escapeAttr(info.fingerprint)}" onclick="this.select()"></p>`,
    );
  }
  const { errors, warnings, humanReview } = model.counts;
  lines.push(
    `<p>Strict conformance: ${errors} error(s), ${warnings} warning(s), ${humanReview} human-review item(s). Warnings need an explicit human decision (<code>--accept-warnings</code>); human-review items are the artistic evaluation itself.</p>`,
  );
  if (model.findings.length > 0) {
    lines.push('<ul>');
    for (const finding of model.findings) {
      lines.push(
        `<li>[${escapeHtml(finding.severity)}] <code>${escapeHtml(finding.rule)}</code> ${escapeHtml(finding.detail)}</li>`,
      );
    }
    lines.push('</ul>');
  } else {
    lines.push('<p>No strict findings.</p>');
  }
  lines.push(
    '<p class="note">Comparing with a previous version: generate a preview with <code>--collection</code> pointed at a pristine checkout and open both pages side by side. No Git integration is built into this tool.</p>',
  );
  return lines.join('\n');
}

const CSS = [
  ':root{color-scheme:light dark}',
  'html[data-theme="light"]{--bg:#fafafa;--panel:#fff;--ink:#1a1a1a;--muted:#5c5c5c;--line:#e2e2e2;--accent:#0b5fff}',
  'html[data-theme="dark"]{--bg:#101114;--panel:#17181c;--ink:#f2f2f2;--muted:#b8b8b8;--line:#2c2e35;--accent:#7aa5ff}',
  'html[data-theme="contrast"]{--bg:#000;--panel:#000;--ink:#fff;--muted:#ffe600;--line:#fff;--accent:#ffe600}',
  'body{font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--bg);color:var(--ink);margin:0 auto;max-width:1100px;padding:24px}',
  'code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;word-break:break-all}',
  '.bar{display:flex;justify-content:space-between;gap:16px;align-items:start;border-bottom:2px solid var(--line);padding-bottom:12px}',
  'h1{font-size:20px;margin:0}',
  'h2{font-size:16px;margin:20px 0 8px}',
  'h3{font-size:13px;margin:12px 0 4px}',
  '.note{color:var(--muted);font-size:12px}',
  '.state{border:1px solid var(--line);border-radius:8px;padding:8px 12px;white-space:nowrap}',
  '.toolbar{position:sticky;top:0;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:8px 12px;margin:16px 0;display:flex;flex-wrap:wrap;gap:16px;align-items:center}',
  '.group{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
  'fieldset.group{border:1px solid var(--line);border-radius:8px;padding:4px 10px 8px}',
  '.group legend{font-size:11px;color:var(--muted);padding:0 4px}',
  ':focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
  '.card{background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px 16px;margin:16px 0}',
  '.badge{font-size:11px;border:1px solid var(--line);border-radius:999px;padding:2px 8px;color:var(--muted)}',
  '.meta{font-size:12px;color:var(--muted)}',
  '.sizes{display:flex;gap:16px;align-items:end;flex-wrap:wrap}',
  '.cell{margin:0;text-align:center}',
  '.cell figcaption{font-size:11px;color:var(--muted)}',
  '.art{position:relative;color:var(--art,#111)}',
  'html[data-theme="dark"] .art{--art:#f5f5f5}',
  'html[data-theme="contrast"] .art{--art:#ffe600}',
  '.art svg{width:100%;height:100%;display:block}',
  '.show-grid .art::after{content:"";position:absolute;inset:0;pointer-events:none;background-image:repeating-linear-gradient(to right,rgba(127,127,127,.45) 0 1px,transparent 1px calc(100%/24)),repeating-linear-gradient(to bottom,rgba(127,127,127,.45) 0 1px,transparent 1px calc(100%/24));outline:1px solid rgba(127,127,127,.8)}',
  '.show-grid .art::before{content:"";position:absolute;inset:calc(100%/12);pointer-events:none;border:1px dashed rgba(127,127,127,.9)}',
  'ul{padding-left:20px}',
  'li{margin:4px 0}',
  '.copy{width:100%;box-sizing:border-box}',
  'footer{margin-top:24px;border-top:1px solid var(--line);padding-top:12px;font-size:12px;color:var(--muted)}',
  '[data-sx]{transition:fill .15s,stroke .15s,opacity .15s}',
  '@media (prefers-reduced-motion: reduce){[data-sx]{transition:none}}',
  '.custom-secondary [data-sx="fill"]{fill:var(--sx,#b5451b);opacity:var(--sxo,.2)}',
  '.custom-secondary [data-sx="dim"]{stroke:var(--sx,#b5451b);opacity:var(--sxo,.2)}',
].join('\n');

const JS = [
  'const root=document.documentElement;',
  'let primaryCustom=false;let secondaryCustom=false;',
  "const clearArtVars=()=>{document.querySelectorAll('.art').forEach((el)=>{el.style.removeProperty('--art');el.style.removeProperty('--sx');el.style.removeProperty('--sxo');});};",
  "const badge=document.getElementById('customBadge');",
  'const syncBadge=()=>{const on=primaryCustom||secondaryCustom;if(badge){badge.hidden=!on;}};',
  "document.querySelectorAll('input[name=theme]').forEach((el)=>{el.addEventListener('change',()=>{root.dataset.theme=el.value;if(!primaryCustom&&!secondaryCustom){clearArtVars();}else{if(primaryCustom){applyPrimary();}if(secondaryCustom){applySecondary();}}});});",
  "const grid=document.getElementById('grid');grid.addEventListener('change',()=>{document.body.classList.toggle('show-grid',grid.checked);});",
  "const primary=document.getElementById('primary');",
  "const applyPrimary=()=>{document.querySelectorAll('.art').forEach((el)=>{el.style.setProperty('--art',primary.value);});};",
  "primary.addEventListener('input',()=>{primaryCustom=true;applyPrimary();syncBadge();});",
  "const secondary=document.getElementById('secondary');const opacity=document.getElementById('secondaryOpacity');const opacityValue=document.getElementById('secondaryOpacityValue');const custom=document.getElementById('customSecondary');",
  "const applySecondary=()=>{document.querySelectorAll('.art').forEach((el)=>{el.style.setProperty('--sx',secondary.value);el.style.setProperty('--sxo',String(Number(opacity.value)/100));});opacityValue.textContent=opacity.value+'%';};",
  "secondary.addEventListener('input',()=>{secondaryCustom=true;applySecondary();syncBadge();});opacity.addEventListener('input',()=>{secondaryCustom=true;applySecondary();syncBadge();});",
  'const syncSecondaryInputs=()=>{const on=custom.checked;secondary.disabled=custom.disabled||!on;opacity.disabled=custom.disabled||!on;};',
  "custom.addEventListener('change',()=>{secondaryCustom=custom.checked;document.body.classList.toggle('custom-secondary',custom.checked);if(custom.checked){applySecondary();}syncSecondaryInputs();syncBadge();});syncSecondaryInputs();",
  "document.getElementById('restore').addEventListener('click',()=>{primaryCustom=false;secondaryCustom=false;custom.checked=false;document.body.classList.remove('custom-secondary');primary.value='#111111';secondary.value='#b5451b';opacity.value='20';clearArtVars();syncSecondaryInputs();syncBadge();});",
].join('\n');

/**
 * Rejects output paths that could clobber the collection, its review
 * registry, or its generated artifacts. The final component is checked
 * with lstat on the literal path, and the nearest existing ancestor is
 * resolved (following directory symlinks and junctions) before the
 * containment check — symlinks are rejected outright, including with
 * --force, which only overrides the already-exists guard. Keeps a
 * mistaken --output from destroying sources.
 *
 * @param {string} collectionDir
 * @param {string} outputPath
 */
function assertSafeOutputPath(collectionDir, outputPath) {
  if (!outputPath.toLowerCase().endsWith('.html')) {
    throw new CliUsageError(
      `refusing output without .html suffix: "${outputPath}"`,
    );
  }
  let rootReal;
  try {
    rootReal = fs.realpathSync(path.resolve(collectionDir));
  } catch {
    throw new CliUsageError(
      `cannot access collection directory "${collectionDir}"`,
    );
  }
  let resolved = path.resolve(outputPath);
  /** @type {import('node:fs').Stats | undefined} */
  let entry;
  try {
    entry = fs.lstatSync(resolved);
  } catch {
    entry = undefined;
  }
  if (entry?.isSymbolicLink()) {
    throw new CliUsageError(
      `symbolic links are not allowed as output: "${outputPath}"`,
    );
  }
  let cursor = resolved;
  while (!fs.existsSync(cursor)) {
    const parent = path.dirname(cursor);
    if (parent === cursor) break;
    cursor = parent;
  }
  let base = cursor;
  try {
    base = fs.realpathSync(cursor);
  } catch {
    base = cursor;
  }
  resolved = path.join(base, path.relative(cursor, resolved));
  const guarded = [
    rootReal,
    path.join(path.dirname(rootReal), 'review'),
    path.join(path.dirname(rootReal), 'generated'),
  ];
  for (const guardedDir of guarded) {
    const relative = path.relative(guardedDir, resolved);
    if (
      relative !== '' &&
      relative !== '..' &&
      !relative.startsWith(`..${path.sep}`) &&
      !path.isAbsolute(relative)
    ) {
      throw new CliUsageError(
        `refusing output inside protected directory "${guardedDir}"`,
      );
    }
  }
  /** @type {import('node:fs').Stats | undefined} */
  let existing;
  try {
    existing = fs.lstatSync(resolved);
  } catch {
    existing = undefined;
  }
  if (existing?.isSymbolicLink()) {
    throw new CliUsageError(
      `symbolic links are not allowed as output: "${outputPath}"`,
    );
  }
}

/**
 * Writes the preview page, creating parent directories. Refuses to
 * overwrite an existing file unless force is set.
 *
 * @param {string} html
 * @param {string} outputPath
 * @param {boolean} force
 */
export function writePreviewFile(html, outputPath, force) {
  try {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  } catch {
    throw new CliUsageError(
      `cannot create output directory for "${outputPath}"`,
    );
  }
  if (!force && fs.existsSync(outputPath)) {
    throw new CliUsageError(
      `refusing to overwrite existing file "${outputPath}" (use --force)`,
    );
  }
  try {
    if (force) {
      fs.writeFileSync(outputPath, html, 'utf-8');
    } else {
      fs.writeFileSync(outputPath, html, { encoding: 'utf-8', flag: 'wx' });
    }
  } catch (error) {
    if (
      error instanceof CliUsageError ||
      (error instanceof Error &&
        /** @type {NodeJS.ErrnoException} */ (error).code === 'EEXIST')
    ) {
      throw new CliUsageError(
        `refusing to overwrite existing file "${outputPath}" (use --force)`,
      );
    }
    throw error;
  }
}

/**
 * Generates a self-contained preview page for one concept. Reads only;
 * canonical sources, the review registry, and generated artifacts are never
 * modified. Defaults to a fresh temporary directory.
 *
 * @param {string} collectionDir
 * @param {string} name
 * @param {{ output?: string, force?: boolean }} [options]
 * @returns {{ concept: string, path: string, bytes: number }}
 */
export function previewIconConcept(collectionDir, name, options) {
  const model = buildPreviewModel(collectionDir, name);
  const html = buildPreviewHtml(model);
  let outputPath = options?.output;
  if (outputPath === undefined) {
    const dir = fs.mkdtempSync(
      path.join(os.tmpdir(), `solaris-preview-${name}-`),
    );
    outputPath = path.join(dir, `${name}.preview.html`);
  }
  assertSafeOutputPath(collectionDir, outputPath);
  writePreviewFile(html, outputPath, options?.force === true);
  return {
    concept: name,
    path: outputPath,
    bytes: Buffer.byteLength(html, 'utf-8'),
  };
}
/**
 * Builds the preview model from a single compilation plus the shared
 * review, identity, and conformance derivations. Nothing is drawn by hand:
 * every rendered pixel comes from validated compiler output.
 *
 * @param {string} collectionDir
 * @param {string} name
 * @returns {PreviewModel}
 */
export function buildPreviewModel(collectionDir, name) {
  const target = compileReviewTarget(collectionDir, name);
  if (!target.ok || target.concept === null) {
    const detail = target.detail ?? 'unknown compile failure';
    throw new IconValidationError(
      `cannot preview "${name}": ${detail}${target.file ? ` (${target.file})` : ''}`,
    );
  }
  const concept = target.concept;
  const registry = tryLoadRegistry(collectionDir);
  const view =
    registry === null
      ? null
      : reviewViewForConcept(concept, name, registry, null);
  const identities = conceptIdentities(concept);
  // Strict diagnostics derive from this same compilation: one compiled
  // representation feeds identity, fingerprint, conformance, and review.
  const strictFindings = [
    ...checkEmptyArtworks(concept),
    ...checkNewContribution(concept),
  ];
  const counts = {
    errors: strictFindings.filter((item) => item.severity === 'error').length,
    warnings: strictFindings.filter((item) => item.severity === 'warning')
      .length,
    humanReview: strictFindings.filter(
      (item) => item.severity === 'human-review',
    ).length,
  };
  /** @type {PreviewModel['variants']} */
  const variants = {
    outline: {
      status: 'absent',
      svg: null,
      instances: null,
      identity: null,
      fingerprint: null,
      viewBox: null,
      rootPresentation: null,
      semanticsProvenance: null,
      approved: false,
    },
    solid: {
      status: 'absent',
      svg: null,
      instances: null,
      identity: null,
      fingerprint: null,
      viewBox: null,
      rootPresentation: null,
      semanticsProvenance: null,
      approved: false,
    },
    duotone: {
      status: 'absent',
      svg: null,
      instances: null,
      identity: null,
      fingerprint: null,
      viewBox: null,
      rootPresentation: null,
      semanticsProvenance: null,
      approved: false,
    },
  };
  for (const variant of /** @type {const} */ ([
    'outline',
    'solid',
    'duotone',
  ])) {
    const status = concept.availability[variant];
    if (status === 'absent') continue;
    if (status === 'synthetic' || concept.artworks[variant] === undefined) {
      variants[variant] = {
        status: 'synthetic',
        svg: null,
        instances: null,
        identity: null,
        fingerprint: null,
        viewBox: null,
        rootPresentation: null,
        semanticsProvenance: null,
        approved: false,
      };
      continue;
    }
    const artwork = concept.artworks[variant];
    if (!artwork) continue;
    const identity = /** @type {string} */ (identities[variant]);
    /** @type {Record<number, string>} */
    const instances = {};
    for (const size of PREVIEW_SIZES) {
      instances[size] = serializeArtworkSvg(
        name,
        variant,
        artwork,
        `${variant}-${size}`,
      );
    }
    variants[variant] = {
      status: 'dedicated',
      svg: serializeArtworkSvg(name, variant, artwork),
      instances,
      identity,
      fingerprint: variantFingerprint(name, variant, identity),
      viewBox: artwork.viewBox,
      rootPresentation: {
        .../** @type {Record<string, string | number>} */ (
          /** @type {unknown} */ (artwork.rootPresentation)
        ),
      },
      semanticsProvenance: artwork.semanticsProvenance,
      approved: view?.variants[variant]?.approved ?? false,
    };
  }
  return {
    name,
    metadata: /** @type {Record<string, unknown>} */ (
      /** @type {unknown} */ (concept.metadata)
    ),
    fingerprint: conceptFingerprint(name, identities),
    review:
      view === null
        ? null
        : {
            state: view.state,
            approvedVariants: [...view.approvedVariants],
          },
    variants,
    findings: strictFindings.map((finding) => ({ ...finding })),
    counts,
  };
}
