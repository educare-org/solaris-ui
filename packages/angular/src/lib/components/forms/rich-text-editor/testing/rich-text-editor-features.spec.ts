import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { SolarisRichTextEditorComponent } from '../component/rich-text-editor.component';
import {
  buildImageFigureHtml,
  buildListHtml,
  buildTaskListHtml,
  normalizeEditorValue,
  resetRichTextBlockSequence,
} from '../functions/rich-text-editor.utils';

describe('SolarisRichTextEditorComponent features', () => {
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

  function placeCaret(node: Node, offset: number): void {
    const range = document.createRange();
    range.setStart(node, offset);
    range.collapse(true);
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
  }

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  function selectFigure(): HTMLElement {
    const figure = area().querySelector('figure[data-image]') as HTMLElement;
    figure.setAttribute('data-selected', '');
    return figure;
  }

  it('exposes control value accessor state', () => {
    create();
    const instance = seam();
    expect((fixture.componentInstance.id as string).length).toBeGreaterThan(0);
    expect(fixture.componentInstance.focused).toBe(false);
    expect(fixture.componentInstance.disabled).toBe(false);
    expect(fixture.componentInstance.readonly).toBe(false);
    expect(fixture.componentInstance.required).toBe(false);
    expect(fixture.componentInstance.invalid).toBe(false);
    instance['setDescribedByIds'](['hint-1']);
    expect(fixture.componentInstance.describedByIds).toEqual(['hint-1']);
    const changed: unknown[] = [];
    const touched: unknown[] = [];
    fixture.componentInstance.registerOnChange((value) => {
      changed.push(value);
    });
    fixture.componentInstance.registerOnTouched(() => {
      touched.push(true);
    });
    fixture.componentInstance.writeValue('<p>hi</p>');
    expect(changed).toHaveLength(0);
    fixture.componentInstance.setDisabledState(true);
    expect(fixture.componentInstance.disabled).toBe(true);
    fixture.detectChanges();
    expect(
      (
        (fixture.nativeElement as HTMLElement).querySelector(
          '[data-action="format"]',
        ) as HTMLButtonElement | null
      )?.disabled,
    ).toBe(true);
  });

  it('focuses the first toolbar action', () => {
    const host = create();
    const instance = seam();
    instance['focusToolbar']();
    const active = document.activeElement as HTMLElement | null;
    expect(active?.closest('.solaris-rich-text-toolbar')).not.toBeNull();
    expect(host.contains(active)).toBe(true);
  });

  it('inserts image links and rejects unsafe urls', () => {
    create();
    const rejected: unknown[] = [];
    fixture.componentInstance.imageRejected.subscribe((v) => rejected.push(v));
    const instance = seam();
    instance['insertImageLink']('javascript:alert(1)');
    expect(rejected).toHaveLength(1);
    expect(area().querySelector('figure[data-image]')).toBeNull();
    instance['insertImageLink']('https://example.com/photo.png?size=1');
    const img = area().querySelector(
      'figure[data-image] img',
    ) as HTMLImageElement;
    expect(img?.getAttribute('src')).toBe(
      'https://example.com/photo.png?size=1',
    );
    expect(img?.getAttribute('alt')).toBe('photo');
  });

  it('ignores image link insertion when disabled', () => {
    create();
    fixture.componentInstance.setDisabledState(true);
    const instance = seam();
    instance['insertImageLink']('https://example.com/photo.png');
    expect(area().querySelector('figure[data-image]')).toBeNull();
  });

  it('updates image alt text with validation', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const rejected: unknown[] = [];
    fixture.componentInstance.imageRejected.subscribe((v) => rejected.push(v));
    const instance = seam();
    instance['updateImageAlt']('ignored');
    expect(rejected).toHaveLength(0);
    selectFigure();
    instance['updateImageAlt']('   ');
    expect(rejected).toHaveLength(1);
    instance['updateImageAlt']('  Sunset  ');
    expect(
      area().querySelector('figure[data-image] img')?.getAttribute('alt'),
    ).toBe('Sunset');
  });

  it('wraps and unwraps image links', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const instance = seam();
    const figure = selectFigure();
    instance['toggleImageLink']('https://example.com/page');
    expect(figure.querySelector('a')?.getAttribute('href')).toBe(
      'https://example.com/page',
    );
    instance['toggleImageLink']('https://example.com/other');
    expect(figure.querySelector('a')).toBeNull();
    expect(figure.querySelector('img')).not.toBeNull();
  });

  it('rejects unsafe image link urls', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const rejected: unknown[] = [];
    fixture.componentInstance.imageRejected.subscribe((v) => rejected.push(v));
    selectFigure();
    const instance = seam();
    instance['toggleImageLink']('javascript:alert(1)');
    expect(rejected).toHaveLength(1);
    expect(area().querySelector('figure[data-image] a')).toBeNull();
  });

  it('prompts for alt and link', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    selectFigure();
    const instance = seam();
    const prompt = vi
      .spyOn(window, 'prompt')
      .mockReturnValueOnce(null)
      .mockReturnValueOnce('  Valley  ')
      .mockReturnValueOnce('https://example.com/page');
    try {
      instance['promptImageAlt']();
      expect(
        area().querySelector('figure[data-image] img')?.getAttribute('alt'),
      ).toBe('A');
      instance['promptImageAlt']();
      expect(
        area().querySelector('figure[data-image] img')?.getAttribute('alt'),
      ).toBe('Valley');
      instance['promptImageLink']();
      expect(
        area().querySelector('figure[data-image] a')?.getAttribute('href'),
      ).toBe('https://example.com/page');
    } finally {
      prompt.mockRestore();
    }
  });

  it('removes the image link on blank prompt input', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const figure = selectFigure();
    const instance = seam();
    instance['toggleImageLink']('https://example.com/page');
    expect(figure.querySelector('a')).not.toBeNull();
    const prompt = vi.spyOn(window, 'prompt').mockReturnValue('   ');
    try {
      instance['promptImageLink']();
      expect(figure.querySelector('a')).toBeNull();
    } finally {
      prompt.mockRestore();
    }
  });

  it('pastes html or text after a figure', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const instance = seam();
    const pasted = area().querySelector('figure[data-image]') as Node;
    placeCaret(pasted, 0);
    const htmlTransfer = {
      getData: (type: string) => (type === 'text/html' ? '<p>pasted</p>' : ''),
    };
    instance['pasteAfterFigure']({ dataTransfer: htmlTransfer } as never);
    expect(area().innerHTML).toContain('pasted');
    instance['pasteAfterFigure']({ dataTransfer: null, data: '' } as never);
    expect(fixture.componentInstance.value().html).toContain('figure');
  });

  it('inserts paragraphs and line breaks after a figure', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const figure = selectFigure();
    placeCaret(figure, 0);
    const instance = seam();
    instance['insertParagraphAfterFigure'](figure, 'insertLineBreak');
    expect(figure.querySelector('br')).not.toBeNull();
    instance['insertParagraphAfterFigure'](figure, 'insertParagraph');
    expect(figure.nextElementSibling?.tagName).toBe('P');
  });

  it('handles resize handle keys', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const figure = selectFigure();
    const handle = document.createElement('span');
    handle.className = 'solaris-image-resize-handle';
    figure.appendChild(handle);
    const instance = seam();
    instance['onResizeHandleKeydown'](
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    const other = document.createElement('span');
    instance['onResizeHandleKeydown'](
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(other.isConnected).toBe(false);
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(figure.style.width.endsWith('px')).toBe(true);
    handle.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowLeft',
        shiftKey: true,
        bubbles: true,
      }),
    );
    expect(figure.style.width.endsWith('px')).toBe(true);
  });

  it('toggles task checkboxes on click', () => {
    create();
    fixture.componentInstance.writeValue(buildTaskListHtml(['Milk', 'Eggs']));
    fixture.detectChanges();
    const checkbox = area().querySelector(
      'input[data-task-checkbox]',
    ) as HTMLInputElement;
    checkbox.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(checkbox.getAttribute('checked')).toBe('');
    checkbox.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(checkbox.hasAttribute('checked')).toBe(false);
  });

  it('blocks checkbox changes when disabled', () => {
    create();
    fixture.componentInstance.setDisabledState(true);
    fixture.componentInstance.writeValue(buildTaskListHtml(['Milk']));
    fixture.detectChanges();
    const checkbox = area().querySelector(
      'input[data-task-checkbox]',
    ) as HTMLInputElement;
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    checkbox.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('splits and exits task list items', () => {
    create();
    fixture.componentInstance.writeValue(
      buildTaskListHtml(['First', 'Second']),
    );
    fixture.detectChanges();
    const items = Array.from(area().querySelectorAll('li'));
    expect(items).toHaveLength(2);
    const instance = seam();
    const first = items[0];
    placeCaret(first.lastChild as Node, 1);
    instance['splitTaskListItem'](first);
    expect(area().querySelectorAll('li')).toHaveLength(3);
    const list = area().querySelector('ul[data-task-list]') as HTMLElement;
    const solo = area().querySelectorAll('li')[0];
    instance['exitTaskList'](solo, list);
    expect(area().querySelector('p')).not.toBeNull();
  });

  it('indents and outdents list items', () => {
    create();
    fixture.componentInstance.writeValue(buildListHtml('ul', ['One', 'Two']));
    fixture.detectChanges();
    const items = Array.from(area().querySelectorAll('li'));
    const list = area().querySelector('ul') as HTMLElement;
    const instance = seam();
    placeCaret(items[1].firstChild as Node, 0);
    instance['indentListItem'](items[1], list);
    expect(items[1].parentElement?.tagName).toBe('UL');
    expect(items[1].parentElement).not.toBe(list);
    const nested = items[1].parentElement as HTMLElement;
    instance['outdentListItem'](items[1], nested);
    expect(list.contains(items[1])).toBe(true);
  });

  it('syncs on keyup and observes editor clicks', () => {
    create();
    fixture.componentInstance.writeValue('<p>hello</p>');
    fixture.detectChanges();
    area().dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
    expect(fixture.componentInstance.value().text).toBe('hello');
    area().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(fixture.componentInstance.value().text).toBe('hello');
  });

  it('reports touched and submits values', () => {
    create();
    const touched: unknown[] = [];
    const submitted: unknown[] = [];
    fixture.componentInstance.registerOnTouched(() => touched.push(true));
    fixture.componentInstance.submitted.subscribe((v) => submitted.push(v));
    fixture.componentInstance.writeValue('<p>done</p>');
    seam()['onEditorBlur']();
    expect(touched).toHaveLength(1);
    fixture.componentInstance.submit();
    expect(submitted).toHaveLength(1);
  });
});
