// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import {
  sanitizeRichTextForEdit,
  sanitizeRichTextForView,
} from '../functions/rich-text-content-policy';

const S01_PAYLOAD =
  '<img src=x alt=audit onerror=globalThis.__solarisAuditExecuted=1>';

describe('rich text content policy', () => {
  describe('S01 regression', () => {
    it('removes the audited unquoted handler payload', () => {
      const clean = sanitizeRichTextForEdit(S01_PAYLOAD);
      expect(clean).not.toContain('onerror');
      expect(clean).not.toContain('__solarisAuditExecuted');
      expect(clean).toContain('<figure data-image');
      expect(clean).toContain('alt="audit"');
    });

    it('removes event handlers in every representation', () => {
      const inputs = [
        '<img src="x" alt="a" onerror="alert(1)">',
        "<img src='x' alt='a' onerror='alert(1)'>",
        '<img src=x alt=a onload=alert(1)>',
        '<IMG SRC=x ALT=a ONERROR=alert(1)>',
        '<p onclick =alert(1)>x</p>',
        '<p onfocus\talert(1)>x</p>',
        '<svg onload=alert(1)><circle r="10"/></svg>',
        '<body onload=alert(1)>x</body>',
        '<a href="x" onmouseover="alert(1)">y</a>',
      ];
      for (const input of inputs) {
        const clean = sanitizeRichTextForEdit(input);
        expect(clean, input).not.toMatch(/on\w+\s*=/i);
        expect(clean, input).not.toContain('alert(1)');
      }
    });

    it('is consistent between edit and view contexts', () => {
      const vectors = [
        S01_PAYLOAD,
        '<p onclick="alert(1)">x</p><svg onload=alert(1)>y</svg>',
        '<a href="javascript:alert(1)">x</a>',
      ];
      for (const input of vectors) {
        expect(sanitizeRichTextForView(input)).toBe(
          sanitizeRichTextForEdit(input),
        );
      }
    });
  });

  describe('elements and attributes', () => {
    it('drops scripts, styles, iframes and their content', () => {
      expect(
        sanitizeRichTextForEdit('<p>hi</p><script>alert(1)</script>'),
      ).toBe('<p>hi</p>');
      expect(
        sanitizeRichTextForEdit('<style>p{color:red}</style><p>hi</p>'),
      ).toBe('<p>hi</p>');
      expect(
        sanitizeRichTextForEdit(
          '<iframe src="https://example.com"></iframe><p>hi</p>',
        ),
      ).toBe('<p>hi</p>');
    });

    it('drops svg, math and unsupported interactive elements', () => {
      expect(
        sanitizeRichTextForEdit('<svg><circle r="10"/></svg><p>hi</p>'),
      ).toBe('<p>hi</p>');
      expect(sanitizeRichTextForEdit('<math><mi>x</mi></math>')).toBe('');
      expect(
        sanitizeRichTextForEdit(
          '<form><button>go</button><select><option>a</option></select></form><p>hi</p>',
        ),
      ).toBe('goa<p>hi</p>');
      expect(sanitizeRichTextForEdit('<canvas id="c"></canvas>')).toBe('');
    });

    it('drops non-conforming inputs but upgrades task checkboxes', () => {
      expect(
        sanitizeRichTextForEdit(
          '<ul><li><input type="text" value="nope" />x</li></ul>',
        ),
      ).toBe('<ul><li>x</li></ul>');
      const upgraded = sanitizeRichTextForEdit(
        '<ul><li><input type="checkbox" disabled />Milk</li></ul>',
      );
      expect(upgraded).toContain('data-task-checkbox');
      expect(upgraded).toContain('tabindex="-1"');
      expect(upgraded).not.toContain('disabled');
      expect(upgraded).toContain('Milk');
    });

    it('drops unknown data attributes', () => {
      const clean = sanitizeRichTextForEdit(
        '<p data-foo="bar" data-align="center">x</p>',
      );
      expect(clean).not.toContain('data-foo');
      expect(clean).toContain('data-align="center"');
    });

    it('drops editor chrome and comments', () => {
      const clean = sanitizeRichTextForEdit(
        '<!-- evil --><p><span class="solaris-block-grip">g</span>hi<span class="solaris-image-resize-handle"></span></p>' +
          '<div class="solaris-block-drop-line"></div>' +
          '<blockquote>q<span class="solaris-rich-text-quote-close">”</span></blockquote>' +
          '<figure data-image data-selected=""><img src="https://example.com/a.png" alt="a" /></figure>',
      );
      expect(clean).not.toContain('<!--');
      expect(clean).not.toContain('solaris-block-grip');
      expect(clean).not.toContain('solaris-image-resize-handle');
      expect(clean).not.toContain('solaris-block-drop-line');
      expect(clean).not.toContain('solaris-rich-text-quote-close');
      expect(clean).not.toContain('data-selected');
      expect(clean).toContain('hi');
      expect(clean).toContain('<figure data-image');
    });

    it('repairs malformed markup without executing it', () => {
      const clean = sanitizeRichTextForEdit(
        '<p>unclosed<strong>bold<img src=x alt=a onerror=alert(1)>',
      );
      expect(clean).not.toContain('onerror');
      expect(clean).toContain('unclosed');
      expect(clean).toContain('bold');
    });
  });

  describe('urls', () => {
    it('keeps safe link targets and drops unsafe schemes', () => {
      expect(
        sanitizeRichTextForEdit('<a href="https://example.com">x</a>'),
      ).toContain('href="https://example.com"');
      expect(sanitizeRichTextForEdit('<a href="mailto:a@b.c">x</a>')).toContain(
        'mailto:',
      );
      expect(sanitizeRichTextForEdit('<a href="#frag">x</a>')).toContain(
        'href="#frag"',
      );
      expect(sanitizeRichTextForEdit('<a href="/rel/path">x</a>')).toContain(
        'href="/rel/path"',
      );
      for (const bad of [
        'javascript:alert(1)',
        'JaVaScRiPt:alert(1)',
        'java\tscript:alert(1)',
        'vbscript:msgbox(1)',
        'data:text/html,<script>alert(1)</script>',
        'file:///etc/passwd',
      ]) {
        const clean = sanitizeRichTextForEdit(`<a href="${bad}">x</a>`);
        expect(clean, bad).not.toContain('href=');
        expect(clean, bad).toContain('>x</a>');
      }
    });

    it('drops empty hrefs and invalid targets', () => {
      expect(sanitizeRichTextForEdit('<a href="">x</a>')).toBe('<a>x</a>');
      expect(
        sanitizeRichTextForEdit(
          '<a href="https://example.com" target="evil">x</a>',
        ),
      ).not.toContain('target=');
      expect(
        sanitizeRichTextForEdit(
          '<a href="https://example.com" target="_blank">x</a>',
        ),
      ).toContain('target="_blank"');
    });

    it('hardens target=_blank links without rel', () => {
      const clean = sanitizeRichTextForEdit(
        '<a href="https://example.com" target="_blank">x</a>',
      );
      expect(clean).toContain('rel="noopener"');
    });

    it('keeps safe image sources and drops dangerous ones', () => {
      expect(
        sanitizeRichTextForEdit(
          '<figure data-image><img src="https://example.com/a.png" alt="a" /></figure>',
        ),
      ).toContain('src="https://example.com/a.png"');
      expect(
        sanitizeRichTextForEdit(
          '<figure data-image><img src="blob:https://example.com/u" alt="a" /></figure>',
        ),
      ).toContain('src="blob:https://example.com/u"');
      expect(
        sanitizeRichTextForEdit(
          '<figure data-image><img src="data:image/png;base64,AAA=" alt="a" /></figure>',
        ),
      ).toContain('src="data:image/png;base64,AAA="');
      for (const bad of [
        'javascript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        'data:image/svg+xml,<svg onload=alert(1)>',
      ]) {
        const clean = sanitizeRichTextForEdit(
          `<figure data-image><img src="${bad}" alt="a" /></figure>`,
        );
        expect(clean, bad).not.toContain('src=');
      }
    });
  });

  describe('styles and classes', () => {
    it('keeps figure widths and drops every other inline style', () => {
      expect(
        sanitizeRichTextForEdit(
          '<figure data-image style="width: 200px;"><img src="https://example.com/a.png" alt="a" /></figure>',
        ),
      ).toContain('style="width: 200px');
      expect(sanitizeRichTextForEdit('<p style="width: 200px;">x</p>')).toBe(
        '<p>x</p>',
      );
      expect(
        sanitizeRichTextForEdit('<p style="color: expression(alert(1))">x</p>'),
      ).toBe('<p>x</p>');
      expect(
        sanitizeRichTextForEdit(
          '<figure data-image style="width: 10px; color: red;"><img src="https://example.com/a.png" alt="a" /></figure>',
        ),
      ).not.toContain('style=');
    });

    it('keeps code line classes and drops the rest', () => {
      expect(
        sanitizeRichTextForEdit(
          '<pre><div class="solaris-rich-text-code-line">a</div></pre>',
        ),
      ).toContain('class="solaris-rich-text-code-line"');
      expect(
        sanitizeRichTextForEdit('<p><span class="nope">x</span></p>'),
      ).toBe('<p><span>x</span></p>');
    });
  });

  describe('legitimate vocabulary', () => {
    it('preserves semantic attributes with valid values', () => {
      const clean = sanitizeRichTextForEdit(
        '<p data-align="center">a</p>' +
          '<ul data-task-list><li><input type="checkbox" data-task-checkbox tabindex="-1" />b</li></ul>' +
          '<pre data-language="typescript" data-line-numbers=""><div class="solaris-rich-text-code-line">c</div></pre>' +
          '<p><span data-mention data-field-id="f1">Name</span></p>' +
          '<p><span data-color="primary">x</span> <span data-highlight="neutral">y</span></p>' +
          '<table><tbody><tr><th scope="col">h</th></tr><tr><td colspan="2">c</td></tr></tbody></table>',
      );
      for (const expected of [
        'data-align="center"',
        'data-task-list',
        'data-task-checkbox',
        'tabindex="-1"',
        'data-language="typescript"',
        'data-line-numbers=""',
        'solaris-rich-text-code-line',
        'data-mention',
        'data-field-id="f1"',
        'data-color="primary"',
        'data-highlight="neutral"',
        'scope="col"',
        'colspan="2"',
      ]) {
        expect(clean, expected).toContain(expected);
      }
    });

    it('preserves the toolbar color palettes', () => {
      const colors = [
        'primary',
        'blue',
        'blueLight',
        'blueDark',
        'petrol',
        'green',
        'lime',
        'yellow',
        'orange',
        'red',
        'magenta',
        'purple',
        'muted',
        'neutralDark',
        'success',
        'danger',
        'info',
        'violet',
      ];
      for (const color of colors) {
        expect(
          sanitizeRichTextForEdit(`<span data-color="${color}">x</span>`),
          color,
        ).toContain(`data-color="${color}"`);
      }
      const highlights = [
        'neutral',
        'blue',
        'green',
        'yellow',
        'red',
        'primary',
      ];
      for (const highlight of highlights) {
        expect(
          sanitizeRichTextForEdit(
            `<span data-highlight="${highlight}">x</span>`,
          ),
          highlight,
        ).toContain(`data-highlight="${highlight}"`);
      }
    });

    it('keeps figure borders and cleared paragraphs', () => {
      expect(
        sanitizeRichTextForEdit(
          '<figure data-image data-bordered=""><img src="https://example.com/a.png" alt="a" /></figure>' +
            '<p data-clear="both"><br /></p>',
        ),
      ).toContain('data-bordered');
      const clean = sanitizeRichTextForEdit('<p data-clear="both">x</p>');
      expect(clean).toContain('data-clear="both"');
      expect(
        sanitizeRichTextForEdit('<p data-clear="left">x</p>'),
      ).not.toContain('data-clear');
    });

    it('drops invalid semantic values', () => {
      expect(sanitizeRichTextForEdit('<p data-align="evil">x</p>')).toBe(
        '<p>x</p>',
      );
      expect(sanitizeRichTextForEdit('<span data-color="evil">x</span>')).toBe(
        '<span>x</span>',
      );
      expect(sanitizeRichTextForEdit('<pre data-language="evil">x</pre>')).toBe(
        '<pre>x</pre>',
      );
      expect(
        sanitizeRichTextForEdit('<pre data-line-numbers="yes">x</pre>'),
      ).toBe('<pre>x</pre>');
      expect(
        sanitizeRichTextForEdit(
          '<table><tbody><tr><td colspan="9999">x</td></tr></tbody></table>',
        ),
      ).toBe('<table><tbody><tr><td>x</td></tr></tbody></table>');
      expect(sanitizeRichTextForEdit('<span data-mention>x</span>')).toBe(
        '<span>x</span>',
      );
    });

    it('keeps links, figures, tables, mentions and code blocks usable', () => {
      const clean = sanitizeRichTextForEdit(
        '<p><a href="https://example.com" target="_blank" rel="noopener">ok</a></p>' +
          '<figure data-image><img src="https://example.com/a.png" alt="Logo" /></figure>' +
          '<table><tbody><tr><th scope="col">H</th></tr><tr><td>C</td></tr></tbody></table>',
      );
      expect(clean).toContain('<a href="https://example.com"');
      expect(clean).toContain('<figure data-image');
      expect(clean).toContain('alt="Logo"');
      expect(clean).toContain('<th scope="col">H</th>');
    });
  });

  describe('stability', () => {
    it('is idempotent over a representative corpus', () => {
      const corpus = [
        S01_PAYLOAD,
        '<p data-align="center"><strong>hi</strong> <a href="https://example.com">x</a></p>',
        '<ul data-task-list><li><input type="checkbox" data-task-checkbox tabindex="-1" />a</li></ul>',
        '<pre data-language="typescript" data-line-numbers=""><div class="solaris-rich-text-code-line">const a = 1;</div></pre>',
        '<figure data-image style="width: 200px;"><img src="https://example.com/a.png" alt="a" /></figure>',
        '<p><span data-mention data-field-id="f1">N</span> <span data-color="red">r</span></p>',
        '<table><tbody><tr><th scope="col">h</th><td colspan="2">c</td></tr></tbody></table>',
        '<p>plain</p><script>alert(1)</script><svg onload=alert(1)>',
      ];
      for (const input of corpus) {
        const once = sanitizeRichTextForEdit(input);
        expect(sanitizeRichTextForEdit(once), input).toBe(once);
        expect(sanitizeRichTextForView(once), input).toBe(once);
      }
    });
  });
});
