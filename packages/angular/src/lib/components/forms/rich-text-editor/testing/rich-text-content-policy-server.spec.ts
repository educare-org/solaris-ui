import { describe, expect, it } from 'vitest';

import {
  sanitizeRichTextForEdit,
  sanitizeRichTextForView,
} from '../functions/rich-text-content-policy';

/**
 * Without a DOM there is no structural sanitization: the policy fails
 * closed to inert text. The model keeps readable content, never markup.
 */
describe('rich text content policy without DOM', () => {
  it('returns text-only paragraphs for hostile markup', () => {
    expect(
      sanitizeRichTextForEdit(
        '<img src=x alt=audit onerror=alert(1)><script>alert(1)</script>',
        undefined,
      ),
    ).toBe('<p>alert(1)</p>');
    expect(
      sanitizeRichTextForView('<p>hi <strong>there</strong></p>', undefined),
    ).toBe('<p>hi there</p>');
  });

  it('returns empty output for empty or markup-only input', () => {
    expect(sanitizeRichTextForEdit('', undefined)).toBe('');
    expect(sanitizeRichTextForEdit('<br />', undefined)).toBe('');
    expect(sanitizeRichTextForView('   ', undefined)).toBe('');
  });
});
