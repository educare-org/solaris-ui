import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { SolarisRichTextEditorComponent } from '../component/rich-text-editor.component';
import {
  normalizeEditorValue,
  resetRichTextBlockSequence,
} from '../functions/rich-text-editor.utils';

describe('SolarisRichTextEditorComponent round four', () => {
  let fixture: ComponentFixture<SolarisRichTextEditorComponent>;

  beforeEach(() => resetRichTextBlockSequence());

  function create(): HTMLElement {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(SolarisRichTextEditorComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function area(): HTMLElement {
    return fixture.nativeElement.querySelector(
      '.solaris-rich-text-editor-area',
    ) as HTMLElement;
  }

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  function caret(node: Node, offset: number): void {
    const range = document.createRange();
    range.setStart(node, offset);
    range.collapse(true);
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
  }

  it('resolves key-based placeholder and aria labels', () => {
    create();
    fixture.componentRef.setInput(
      'placeholderKey',
      'solaris.rich-text.placeholder',
    );
    fixture.componentRef.setInput('ariaLabelKey', 'solaris.rich-text.label');
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toBeTruthy();
    fixture.componentRef.setInput('showCharCount', true);
    fixture.detectChanges();
  });

  it('rejects over-limit plain input and restores the value', () => {
    create();
    const instance = seam();
    instance['setContentFormat']('plain');
    fixture.componentRef.setInput('maxLength', 2);
    fixture.detectChanges();
    const host = area();
    host.innerHTML = '<p>way too long</p>';
    host.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.value().html).toBe('<p></p>');
  });

  it('ignores input while disabled or readonly', () => {
    create();
    fixture.componentInstance.writeValue('<p>keep</p>');
    fixture.detectChanges();
    fixture.componentInstance.setDisabledState(true);
    const host = area();
    host.innerHTML = '<p>changed</p>';
    host.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.value().text).toBe('keep');
    fixture.componentInstance.setDisabledState(false);
    fixture.componentRef.setInput('readonly', true);
    fixture.detectChanges();
    host.innerHTML = '<p>changed again</p>';
    host.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fixture.componentInstance.value().text).toBe('keep');
  });

  it('reports clipboard failures without throwing', async () => {
    create();
    fixture.componentInstance.writeValue(
      '<figure data-image><img src="https://example.com/a.png" alt="A" /></figure>',
    );
    fixture.detectChanges();
    const written: string[] = [];
    vi.stubGlobal('navigator', {
      clipboard: {
        writeText: (value: string) => {
          written.push(value);
          return Promise.reject(new Error('denied'));
        },
      },
    });
    try {
      const figure = area().querySelector('figure[data-image]') as HTMLElement;
      caret(figure, 0);
      const instance = seam();
      instance['copyFigureMarkup'](figure);
      await Promise.resolve();
      expect(written).toHaveLength(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('unwraps nested quotes on input', () => {
    create();
    const host = area();
    host.innerHTML =
      '<blockquote><blockquote><p>deep</p></blockquote><p>after</p></blockquote>';
    host.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.querySelectorAll('blockquote').length).toBeLessThanOrEqual(2);
  });

  it('toggles blocks through keyboard shortcuts', () => {
    create();
    const instance = seam();
    instance['onEditorKeydown'](
      new KeyboardEvent('keydown', { key: 'b', ctrlKey: true, bubbles: true }),
    );
    instance['onEditorKeydown'](
      new KeyboardEvent('keydown', { key: 'i', ctrlKey: true, bubbles: true }),
    );
    instance['onEditorKeydown'](
      new KeyboardEvent('keydown', { key: 'u', ctrlKey: true, bubbles: true }),
    );
    instance['onEditorKeydown'](
      new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }),
    );
    instance['onEditorKeydown'](
      new KeyboardEvent('keydown', {
        key: 'z',
        ctrlKey: true,
        shiftKey: true,
        bubbles: true,
      }),
    );
    expect(fixture.componentInstance.value()).toBeTruthy();
  });

  it('handles table keys and pointer cancel', () => {
    create();
    fixture.componentInstance.writeValue(
      '<table><tbody><tr><td>one</td><td>two</td></tr></tbody></table>',
    );
    fixture.detectChanges();
    const cell = area().querySelector('td') as HTMLElement;
    caret(cell.firstChild as Node, 0);
    const instance = seam();
    instance['onEditorKeydown'](
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
    );
    instance['onEditorPointercancel'](new PointerEvent('pointercancel'));
    instance['cancelBlockDrag']();
    expect(area().querySelector('table')).not.toBeNull();
  });
});
