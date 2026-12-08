import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

import {
  isEmptyValue,
  normalizeEditorValue,
} from '../../functions/rich-text-editor.utils';
import { sanitizeRichTextForView } from '../../functions/rich-text-content-policy';
import {
  isQuoteEdgeLineEmpty,
  quoteCloseMarkReference,
} from '../../functions/rich-text-editor.dom';
import { SOLARIS_RICH_TEXT_QUOTE_CLOSE_MARK_CLASS } from '../../model/rich-text-editor.defaults';

import type { SolarisRichTextValue } from '../../model/rich-text-editor.types';

@Component({
  selector: 'solaris-rich-text-view',
  standalone: true,
  imports: [],
  templateUrl: './view.component.html',
  styleUrls: ['./view.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'solaris-rich-text-view',
    '[attr.data-empty]': 'isEmpty() ? "" : null',
    '[attr.role]': 'regionRole()',
    '[attr.aria-label]': 'ariaLabel()',
  },
})
export class SolarisRichTextViewComponent {
  private readonly sanitizer = inject(DomSanitizer);

  readonly value = input<SolarisRichTextValue | string | null | undefined>(
    undefined,
  );
  readonly ariaLabel = input<string | undefined>(undefined);

  protected readonly normalized = computed(() =>
    normalizeEditorValue(
      this.value(),
      typeof document === 'undefined' ? undefined : document,
    ),
  );

  protected readonly isEmpty = computed(() => isEmptyValue(this.normalized()));

  protected readonly regionRole = computed(() =>
    this.ariaLabel() ? 'region' : null,
  );

  protected readonly safeHtml = computed<SafeHtml | string>(() => {
    const html = this.normalized().html;
    if (typeof document === 'undefined') return '';
    // Exception: sanitized-bypass — Angular sanitization strips the data-*
    // Exception: sanitized-bypass — vocabulary, so only policy-sanitized
    // Exception: sanitized-bypass — output may reach the trust boundary.
    /* SECURITY_EXCEPTION: policy-sanitized output only; never raw HTML. */
    return this.sanitizer.bypassSecurityTrustHtml(
      this.decorateQuoteMarks(sanitizeRichTextForView(html, document)),
    );
  });

  /**
   * Re-adds the closing quote marks the policy strips as editor chrome.
   * Static markup (constant class, constant glyph) applied to the already
   * sanitized fragment — never to raw consumer HTML.
   */
  private decorateQuoteMarks(cleanHtml: string): string {
    const template = document.createElement('template');
    // Exception: inert-template-marks — static quote marks are placed on the
    // Exception: inert-template-marks — already sanitized fragment; read-only.
    /* SECURITY_EXCEPTION: parsing policy-sanitized HTML in an inert template; read-only, inert. */
    template.innerHTML = cleanHtml;
    const content = template.content;
    for (const quote of Array.from(content.querySelectorAll('blockquote'))) {
      if (!(quote instanceof HTMLElement)) continue;
      quote.toggleAttribute(
        'data-hide-open',
        isQuoteEdgeLineEmpty(quote, true),
      );
      this.placeQuoteCloseMark(quote);
    }
    // Exception: inert-template-read — serialize the decorated fragment;
    // Exception: inert-template-read — nothing reaches the live DOM here.
    /* SECURITY_EXCEPTION: serializing the decorated sanitized fragment; read-only, nothing reaches the live DOM. */
    return template.innerHTML;
  }

  private placeQuoteCloseMark(quote: HTMLElement): void {
    for (const child of Array.from(quote.childNodes)) {
      if (
        child instanceof Element &&
        child.classList.contains(SOLARIS_RICH_TEXT_QUOTE_CLOSE_MARK_CLASS)
      ) {
        child.remove();
      }
    }
    const { insert, before } = quoteCloseMarkReference(quote);
    if (!insert || typeof document === 'undefined') return;
    const mark = document.createElement('span');
    mark.className = SOLARIS_RICH_TEXT_QUOTE_CLOSE_MARK_CLASS;
    mark.setAttribute('contenteditable', 'false');
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = '”';
    quote.insertBefore(mark, before);
  }
}
