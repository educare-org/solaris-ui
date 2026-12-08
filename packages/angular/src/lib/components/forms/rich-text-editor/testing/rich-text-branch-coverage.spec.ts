import { describe, expect, it } from 'vitest';

import { SOLARIS_RICH_TEXT_QUOTE_CLOSE_MARK_CLASS } from '../model/rich-text-editor.defaults';
import {
  anchorOf,
  expandRangeToInlineAncestors,
  isEmptyMarker,
  isQuoteEdgeLineEmpty,
  quoteCloseMarkReference,
  sharedInlineAncestor,
} from '../functions/rich-text-editor.dom';
import { sanitizeRichTextForEdit } from '../functions/rich-text-content-policy';
import {
  accumulateActiveElement,
  blockKindForTag,
  buildDataSpanHtml,
  buildLinkHtml,
  buildListHtml,
  buildTaskItemHtml,
  clampTableDimension,
  createActiveScan,
  fromPlainText,
  getWordCount,
  matchesImageAccept,
  parseCssRgba,
  snapImageWidth,
  truncateToMaxLength,
  unwrapInlineFormatting,
  validateImageSelection,
} from '../functions/rich-text-editor.utils';

describe('rich text branch coverage', () => {
  it('counts zero words for blank text', () => {
    expect(getWordCount(fromPlainText('   '))).toBe(0);
  });

  it('returns the same value when truncation is a no-op', () => {
    const value = fromPlainText('hi');
    expect(truncateToMaxLength(value, 10)).toBe(value);
  });

  it('rejects non-color strings when parsing rgba', () => {
    expect(parseCssRgba('not-a-color')).toBeNull();
  });

  it('matches wildcard image accepts', () => {
    expect(
      matchesImageAccept('image/*', {
        name: 'a.png',
        size: 10,
        mime: 'image/png',
      }),
    ).toBe(true);
  });

  it('matches image accepts by file extension', () => {
    expect(
      matchesImageAccept('.png', {
        name: 'photo.png',
        size: 10,
        mime: 'image/png',
      }),
    ).toBe(true);
  });

  it('rejects selections without a matching extension', () => {
    expect(
      matchesImageAccept('.png', {
        name: 'photo',
        size: 10,
        mime: 'image/png',
      }),
    ).toBe(false);
  });

  it('accepts valid image selections', () => {
    expect(
      validateImageSelection(
        { maxSizeBytes: 100 },
        { name: 'a.png', size: 10, mime: 'image/png' },
      ),
    ).toBeNull();
  });

  it('falls back for non-finite table dimensions', () => {
    expect(clampTableDimension(Number.NaN, 3)).toBe(3);
  });

  it('labels links with the url when text is blank', () => {
    expect(buildLinkHtml('https://example.com', '   ')).toContain(
      '>https://example.com</a>',
    );
  });

  it('classifies code and paragraph block kinds', () => {
    expect(blockKindForTag('pre')).toBe('code');
    expect(blockKindForTag('p')).toBe('paragraph');
  });

  it('builds a placeholder item for empty lists', () => {
    expect(buildListHtml('ul', [])).toBe('<ul><li><br /></li></ul>');
  });

  it('builds checked task items with text', () => {
    const item = buildTaskItemHtml('done', true);
    expect(item).toContain('done');
    expect(item).toContain('checked');
  });

  it('builds highlight-only data spans', () => {
    expect(buildDataSpanHtml({ highlight: 'green', text: 'x' })).toBe(
      '<span data-highlight="green">x</span>',
    );
  });

  it('tolerates stray closing spans when unwrapping', () => {
    expect(unwrapInlineFormatting('</span>hi')).toBe('</span>hi');
  });

  it('returns the input for non-finite snap widths', () => {
    expect(Number.isNaN(snapImageWidth(Number.NaN, 100))).toBe(true);
  });

  it('uses the default step for invalid snap steps', () => {
    expect(snapImageWidth(50, 100, 0)).toBe(50);
  });

  it('detects italic, underline and strike marks', () => {
    const cases = [
      ['em', 'italic'],
      ['u', 'underline'],
      ['s', 'strike'],
    ] as const;
    for (const [tag, mark] of cases) {
      const scan = createActiveScan();
      accumulateActiveElement(document.createElement(tag), scan);
      expect(scan.marks[mark]).toBe(true);
    }
  });

  it('resolves a shared inline ancestor for one node', () => {
    const host = document.createElement('div');
    host.innerHTML = '<p><strong>ab</strong></p>';
    const strong = host.querySelector('strong');
    const text = strong?.firstChild ?? null;
    expect(sharedInlineAncestor(text, text, 'strong', host)).toBe(strong);
  });

  it('treats elements with text as non-empty markers', () => {
    const paragraph = document.createElement('p');
    paragraph.textContent = 'hi';
    expect(isEmptyMarker(paragraph)).toBe(false);
  });

  it('resolves anchors from null and nested text', () => {
    expect(anchorOf(null)).toBeNull();
    const holder = document.createElement('p');
    holder.innerHTML = '<a href="https://example.com">x</a>';
    const text = holder.querySelector('a')?.firstChild ?? null;
    expect(anchorOf(text)?.getAttribute('href')).toBe('https://example.com');
  });

  it('reports quotes starting with text as non-empty', () => {
    const quote = document.createElement('blockquote');
    quote.textContent = 'hi';
    expect(isQuoteEdgeLineEmpty(quote, true)).toBe(false);
  });

  it('skips chrome nodes when checking quote edges', () => {
    const quote = document.createElement('blockquote');
    quote.appendChild(document.createComment('note'));
    const grip = document.createElement('span');
    grip.setAttribute('class', 'solaris-block-grip');
    quote.appendChild(grip);
    const mark = document.createElement('span');
    mark.setAttribute('class', SOLARIS_RICH_TEXT_QUOTE_CLOSE_MARK_CLASS);
    quote.appendChild(mark);
    const tail = document.createElement('span');
    tail.textContent = 'hi';
    quote.appendChild(tail);
    expect(isQuoteEdgeLineEmpty(quote, true)).toBe(false);
  });

  it('ignores comments when placing the quote close mark', () => {
    const quote = document.createElement('blockquote');
    quote.appendChild(document.createComment('note'));
    expect(quoteCloseMarkReference(quote)).toEqual({
      insert: true,
      before: null,
    });
  });

  it('skips grip chrome when placing the quote close mark', () => {
    const quote = document.createElement('blockquote');
    const grip = document.createElement('span');
    grip.setAttribute('class', 'solaris-block-grip');
    quote.appendChild(grip);
    expect(quoteCloseMarkReference(quote).insert).toBe(false);
  });

  it('places the close mark after plain inline content', () => {
    const quote = document.createElement('blockquote');
    const inline = document.createElement('span');
    inline.textContent = 'hi';
    quote.appendChild(inline);
    const reference = quoteCloseMarkReference(quote);
    expect(reference.insert).toBe(true);
    expect(reference.before).toBeNull();
  });

  it('leaves ranges without inline ancestors untouched', () => {
    const host = document.createElement('div');
    const text = document.createTextNode('hi');
    const range = document.createRange();
    range.setStart(text, 0);
    range.setEnd(text, 2);
    expandRangeToInlineAncestors(range, host);
    expect(range.toString()).toBe('hi');
  });

  it('fails closed for owners without a view', () => {
    const stub = { defaultView: null } as unknown as Document;
    expect(sanitizeRichTextForEdit('<p>hi</p>', stub)).toBe('<p>hi</p>');
  });
});
