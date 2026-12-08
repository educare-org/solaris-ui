import createDOMPurify from 'dompurify';
import type {
  Config as DOMPurifyConfig,
  DOMPurify,
  UponSanitizeAttributeHookEvent,
} from 'dompurify';

import {
  SOLARIS_RICH_TEXT_CODE_LANGUAGES,
  SOLARIS_RICH_TEXT_QUOTE_CLOSE_MARK_CLASS,
} from '../model/rich-text-editor.defaults';

import { escapeHtml, stripHtmlToText } from './rich-text-editor.utils';

declare const ngDevMode: boolean | undefined;

// Exception: owner-threading — structural sanitization needs a DOM, so every
// Exception: owner-threading — entry point below takes the owner explicitly
// Exception: owner-threading — and fails closed to inert text without one.

const POLICY_ALLOWED_TAGS: readonly string[] = [
  'p',
  'h1',
  'h2',
  'h3',
  'blockquote',
  'pre',
  'code',
  'strong',
  'em',
  'u',
  's',
  'sub',
  'sup',
  'a',
  'ul',
  'ol',
  'li',
  'br',
  'hr',
  'span',
  'figure',
  'img',
  'figcaption',
  'input',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'caption',
  'div',
];

/**
 * Attributes admitted by the DOMPurify pass. Each one is further restricted
 * per element by the attribute gate below; anything not listed here never
 * reaches the hooks.
 */
const POLICY_ALLOWED_ATTRS: readonly string[] = [
  'href',
  'target',
  'rel',
  'alt',
  'src',
  'scope',
  'colspan',
  'rowspan',
  'type',
  'checked',
  'tabindex',
  'class',
  'style',
  'data-mention',
  'data-field-id',
  'data-image',
  'data-highlight',
  'data-task-list',
  'data-language',
  'data-line-numbers',
  'data-align',
  'data-bordered',
  'data-clear',
  'data-color',
  'data-task-checkbox',
];

/**
 * Elements that are always removed, even though a closed allowlist would
 * drop them anyway. Explicit for auditability; content of `script`/`style`
 * is discarded, other tags unwrap (children are re-checked).
 */
const POLICY_FORBID_TAGS: readonly string[] = [
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'applet',
  'base',
  'basefont',
  'link',
  'meta',
  'title',
  'svg',
  'math',
  'template',
  'slot',
  'form',
  'button',
  'select',
  'option',
  'optgroup',
  'textarea',
  'fieldset',
  'legend',
  'label',
  'frame',
  'frameset',
  'noembed',
  'noframes',
  'noscript',
  'map',
  'area',
];

/** Internal editor chrome: live-DOM helpers that must never be committed. */
const CHROME_SELECTOR = [
  '.solaris-block-grip',
  '.solaris-image-resize-handle',
  '.solaris-image-size-badge',
  '.solaris-image-snap-guides',
  '.solaris-block-drop-line',
  `.${SOLARIS_RICH_TEXT_QUOTE_CLOSE_MARK_CLASS}`,
].join(',');

/** Temporary engine marker, removed synchronously but cleaned defensively. */
const ENGINE_TEMP_ATTR = 'data-solaris-tmp';

/** Only code lines may carry a class, and only this one. */
const CODE_LINE_CLASS = 'solaris-rich-text-code-line';

const ALIGN_TAGS: ReadonlySet<string> = new Set([
  'p',
  'h1',
  'h2',
  'h3',
  'blockquote',
  'pre',
  'li',
  'figure',
  'td',
  'th',
  'div',
]);

const ALIGN_VALUES: ReadonlySet<string> = new Set([
  'center',
  'right',
  'justify',
  'start-wrap',
  'end-wrap',
]);

const LINK_TARGETS: ReadonlySet<string> = new Set([
  '_blank',
  '_self',
  '_parent',
  '_top',
]);

const REL_TOKENS: ReadonlySet<string> = new Set(['noopener', 'noreferrer']);

const TABLE_SCOPES: ReadonlySet<string> = new Set([
  'col',
  'row',
  'colgroup',
  'rowgroup',
  'auto',
]);

const SPAN_DIMENSION = /^\d{1,3}$/;

const FIGURE_STYLE = /^(?:width|max-width)\s*:\s*\d+(?:\.\d+)?px\s*;?$/i;

const IMAGE_RASTER_DATA_URL =
  /^data:image\/(?:png|jpe?g|gif|webp);base64,[a-z0-9+/=\s]+$/i;

const FIELD_ID_PATTERN = /^[A-Za-z0-9_:-]{1,128}$/;

const LANGUAGE_IDS: ReadonlySet<string> = new Set(
  SOLARIS_RICH_TEXT_CODE_LANGUAGES.map((language) => language.id),
);

/**
 * Palette values the editor can produce. Kept next to the policy (not
 * inferred from markup) so unknown values are dropped instead of trusted.
 * Covered by tests iterating the toolbar palettes.
 */
const CONTENT_COLORS: ReadonlySet<string> = new Set([
  'primary',
  'primaryLight',
  'primaryDark',
  'success',
  'successLight',
  'successDark',
  'warning',
  'warningLight',
  'warningDark',
  'danger',
  'dangerLight',
  'dangerDark',
  'info',
  'infoLight',
  'infoDark',
  'accent',
  'accentLight',
  'accentDark',
  'cyan',
  'cyanLight',
  'cyanDark',
  'pink',
  'pinkLight',
  'pinkDark',
  'violet',
  'violetLight',
  'violetDark',
  'muted',
  'neutralDark',
  'blue',
  'blueLight',
  'blueDark',
  'petrol',
  'petrolLight',
  'petrolDark',
  'green',
  'greenLight',
  'greenDark',
  'lime',
  'limeLight',
  'limeDark',
  'yellow',
  'yellowLight',
  'yellowDark',
  'orange',
  'orangeLight',
  'orangeDark',
  'red',
  'redLight',
  'redDark',
  'magenta',
  'magentaLight',
  'magentaDark',
  'purple',
  'purpleLight',
  'purpleDark',
]);

const CONTENT_HIGHLIGHTS: ReadonlySet<string> = new Set([
  ...CONTENT_COLORS,
  'neutral',
]);

let cachedOwner: Document | null = null;
let cachedPurify: DOMPurify | null = null;

function getPurify(owner: Document | undefined): DOMPurify | null {
  if (owner === undefined) {
    return null;
  }
  if (cachedOwner === owner) {
    return cachedPurify;
  }
  cachedOwner = owner;
  cachedPurify = null;
  const view = owner.defaultView;
  if (view === null) {
    return null;
  }
  let purify: DOMPurify;
  try {
    purify = createDOMPurify(view);
  } catch {
    return null;
  }
  if (!purify.isSupported) {
    return null;
  }
  try {
    // Exception: realm-smoke-test — check the instance against the current
    // Exception: realm-smoke-test — owner before trusting it: server
    // Exception: realm-smoke-test — renderers can mix realms, leaving a bound
    // Exception: realm-smoke-test — instance unable to walk parsed nodes.
    // Exception: realm-smoke-test — Fail closed here, never on commit.
    purify.sanitize('<p></p>', baseConfig());
  } catch {
    return null;
  }
  purify.addHook('uponSanitizeAttribute', restrictAttribute);
  purify.addHook('afterSanitizeAttributes', hardenBlankTarget);
  cachedPurify = purify;
  return purify;
}

function baseConfig(): DOMPurifyConfig {
  return {
    ALLOWED_TAGS: [...POLICY_ALLOWED_TAGS],
    ALLOWED_ATTR: [...POLICY_ALLOWED_ATTRS],
    FORBID_TAGS: [...POLICY_FORBID_TAGS],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    ALLOW_UNKNOWN_PROTOCOLS: false,
    ALLOWED_NAMESPACES: ['http://www.w3.org/1999/xhtml'],
    ALLOWED_URI_REGEXP:
      /^(?:(?:https?|mailto|tel|blob|data):|(?![a-zA-Z][a-zA-Z0-9+.-]*:))[^]*$/i,
    WHOLE_DOCUMENT: false,
    RETURN_DOM: false,
    IN_PLACE: false,
    KEEP_CONTENT: true,
  };
}

function restrictAttribute(
  node: Element,
  data: UponSanitizeAttributeHookEvent,
): void {
  const tag = node.tagName.toLowerCase();
  const name = data.attrName.toLowerCase();
  const value = data.attrValue;
  if (!isAllowedAttribute(tag, name, value, node)) {
    data.keepAttr = false;
  }
}

function hardenBlankTarget(node: Node): void {
  if (node.nodeType !== 1) return;
  const el = node as Element;
  if (el.tagName.toLowerCase() !== 'a') return;
  if (el.getAttribute('target') !== '_blank') return;
  const rel = el.getAttribute('rel') ?? '';
  if (/\bnoopener\b/i.test(rel) || /\bnoreferrer\b/i.test(rel)) return;
  el.setAttribute(
    'rel',
    rel.trim().length > 0 ? `${rel.trim()} noopener` : 'noopener',
  );
}

function isAllowedAttribute(
  tag: string,
  name: string,
  value: string,
  node: Element,
): boolean {
  switch (name) {
    case 'href':
      return tag === 'a' && isSafeLinkUrl(value);
    case 'target':
      return tag === 'a' && LINK_TARGETS.has(value.trim());
    case 'rel':
      return (
        tag === 'a' &&
        value
          .trim()
          .split(/\s+/)
          .every((token) => token === '' || REL_TOKENS.has(token.toLowerCase()))
      );
    case 'src':
      return tag === 'img' && isSafeImageSource(value);
    case 'alt':
      return tag === 'img';
    case 'type':
      return tag === 'input' && value.trim().toLowerCase() === 'checkbox';
    case 'checked':
      return (
        tag === 'input' &&
        (value === '' || value.trim().toLowerCase() === 'checked')
      );
    case 'tabindex':
      return tag === 'input' && value.trim() === '-1';
    case 'data-task-checkbox':
      return (
        tag === 'input' &&
        value === '' &&
        (node.getAttribute('type') ?? '').trim().toLowerCase() === 'checkbox'
      );
    case 'scope':
      return (
        (tag === 'th' || tag === 'td') &&
        TABLE_SCOPES.has(value.trim().toLowerCase())
      );
    case 'colspan':
    case 'rowspan':
      return (
        (tag === 'th' || tag === 'td') && SPAN_DIMENSION.test(value.trim())
      );
    case 'data-image':
      return tag === 'figure' && value === '';
    case 'data-align':
      return ALIGN_TAGS.has(tag) && ALIGN_VALUES.has(value.trim());
    case 'data-bordered':
      return tag === 'figure' && value === '';
    case 'data-clear':
      return (tag === 'p' || tag === 'div') && value.trim() === 'both';
    case 'data-task-list':
      return tag === 'ul' && value === '';
    case 'data-language':
      return tag === 'pre' && LANGUAGE_IDS.has(value.trim());
    case 'data-line-numbers':
      return tag === 'pre' && value === '';
    case 'data-mention':
      return (
        tag === 'span' &&
        value === '' &&
        node.hasAttribute('data-field-id') &&
        FIELD_ID_PATTERN.test(node.getAttribute('data-field-id') ?? '')
      );
    case 'data-field-id':
      return tag === 'span' && FIELD_ID_PATTERN.test(value);
    case 'data-color':
      return tag === 'span' && CONTENT_COLORS.has(value.trim());
    case 'data-highlight':
      return tag === 'span' && CONTENT_HIGHLIGHTS.has(value.trim());
    case 'class':
      return (
        tag === 'div' &&
        value
          .trim()
          .split(/\s+/)
          .every((token) => token === CODE_LINE_CLASS)
      );
    case 'style':
      // Exception: figure-resize-style — inline style is forbidden everywhere
      // Exception: figure-resize-style — except the figure width the resize
      // Exception: figure-resize-style — flow writes. Single declaration,
      // Exception: figure-resize-style — pixel units, no URLs or functions.
      // Exception: figure-resize-style — Colors and highlights use semantic
      // Exception: figure-resize-style — attributes, never inline style.
      return tag === 'figure' && FIGURE_STYLE.test(value.trim());
    default:
      return false;
  }
}

/**
 * URL values are validated as values (never markup). Leading C0/space
 * characters are stripped first because the URL parser drops them before
 * scheme detection (`java\tscript:` hardening).
 */
function stripUrlWhitespace(raw: string): string {
  // Exception: url-whitespace — C0 controls, DEL, ASCII space and Unicode
  // Exception: url-whitespace — spaces: the URL parser drops these before
  // Exception: url-whitespace — scheme detection, so validation strips them
  // Exception: url-whitespace — first (`java\tscript:` hardening).
  /* eslint-disable no-control-regex -- URL whitespace set per WHATWG URL parsing; value check only, never markup. */
  return raw.replace(
    /[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]+/g,
    '',
  );
  /* eslint-enable no-control-regex */
}

function hasScheme(value: string): boolean {
  return /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value);
}

function isSafeLinkUrl(raw: string): boolean {
  const value = stripUrlWhitespace(raw).trim();
  if (value.length === 0) return false;
  if (value.startsWith('#')) return true;
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(value)?.[1]?.toLowerCase();
  if (scheme !== undefined) {
    return (
      scheme === 'http' ||
      scheme === 'https' ||
      scheme === 'mailto' ||
      scheme === 'tel'
    );
  }
  return !hasScheme(value);
}

function isSafeImageSource(raw: string): boolean {
  const value = stripUrlWhitespace(raw).trim();
  if (value.length === 0) return false;
  const scheme = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(value)?.[1]?.toLowerCase();
  if (scheme !== undefined) {
    if (scheme === 'http' || scheme === 'https' || scheme === 'blob') {
      return true;
    }
    if (scheme === 'data') {
      return IMAGE_RASTER_DATA_URL.test(value);
    }
    return false;
  }
  return !hasScheme(value);
}

function prepareTemplateContent(root: ParentNode, owner: Document): void {
  const walker = owner.createTreeWalker(root, NodeFilter.SHOW_COMMENT);
  const comments: Comment[] = [];
  let current = walker.nextNode() as Comment | null;
  while (current !== null) {
    comments.push(current);
    current = walker.nextNode() as Comment | null;
  }
  for (const comment of comments) comment.remove();

  for (const chrome of Array.from(root.querySelectorAll(CHROME_SELECTOR))) {
    chrome.remove();
  }
  for (const stamped of Array.from(
    root.querySelectorAll(`[${ENGINE_TEMP_ATTR}]`),
  )) {
    stamped.removeAttribute(ENGINE_TEMP_ATTR);
  }

  for (const input of Array.from(root.querySelectorAll('input'))) {
    const type = (input.getAttribute('type') ?? '').trim().toLowerCase();
    if (type !== 'checkbox') {
      input.remove();
      continue;
    }
    if (!input.hasAttribute('data-task-checkbox')) {
      input.setAttribute('data-task-checkbox', '');
    }
    if (!input.hasAttribute('tabindex')) {
      input.setAttribute('tabindex', '-1');
    }
    input.removeAttribute('disabled');
    input.removeAttribute('contenteditable');
  }

  for (const img of Array.from(root.querySelectorAll('img'))) {
    if (img.closest('figure') !== null) continue;
    const alt = (img.getAttribute('alt') ?? '').trim();
    const src = (img.getAttribute('src') ?? '').trim();
    if (alt.length === 0 || src.length === 0) {
      img.remove();
      continue;
    }
    const figure = owner.createElement('figure');
    figure.setAttribute('data-image', '');
    img.replaceWith(figure);
    figure.append(img);
  }
}

function sanitizeWithPolicy(html: string, owner: Document | undefined): string {
  const purify = getPurify(owner);
  if (purify === null || owner === undefined) {
    return textOnlyFallback(html);
  }
  const template = owner.createElement('template');
  // Exception: inert-template-parse — content parsed here is allowlisted
  // Exception: inert-template-parse — below before any consumer can use it.
  /* SECURITY_EXCEPTION: parsing untrusted HTML in an inert template; content allowlisted below. */
  template.innerHTML = html;
  const content = template.content;
  if (content !== null && content !== undefined) {
    prepareTemplateContent(content, owner);
  }
  // Exception: inert-template-serialize — the fragment below stays inert and
  // Exception: inert-template-serialize — read-only; failures fail closed.
  /* SECURITY_EXCEPTION: serializing the allowlisted inert fragment for DOMPurify; read-only, fail-closed. */
  try {
    return purify.sanitize(template.innerHTML, baseConfig()).trim();
  } catch {
    if (
      typeof console !== 'undefined' &&
      typeof ngDevMode !== 'undefined' &&
      ngDevMode
    ) {
      console.warn(
        '[SolarisRTE] Rich text sanitizer failed closed to plain text.',
      );
    }
    return textOnlyFallback(html);
  }
}

/**
 * Server/unsupported-environment fallback: no tags at all, readable text
 * preserved inside a paragraph. Cannot introduce markup: the result is
 * escaped after stripping.
 */
function textOnlyFallback(html: string): string {
  const text = stripHtmlToText(html).trim();
  if (text.length === 0) return '';
  return `<p>${escapeHtml(text)}</p>`;
}

/**
 * Sanitize untrusted HTML for the editable surface and every value the
 * editor commits or emits. Idempotent: sanitizing twice is a no-op.
 * The caller threads the owner explicitly; without one the result fails
 * closed to inert text (same output as an unsupported environment).
 */
export function sanitizeRichTextForEdit(
  html: string,
  owner: Document | undefined,
): string {
  return sanitizeWithPolicy(html, owner);
}

/**
 * Sanitize HTML for read-only rendering. Same base policy as editing; the
 * two entry points pin the context seam for justified read-only deltas
 * (none today — divergence must remain explicit and tested). The caller
 * threads the owner explicitly; without one the result fails closed.
 */
export function sanitizeRichTextForView(
  html: string,
  owner: Document | undefined,
): string {
  return sanitizeWithPolicy(html, owner);
}
