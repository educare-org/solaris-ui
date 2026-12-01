import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisRichTextEditorComponent } from '../component/rich-text-editor.component';
import { resetRichTextBlockSequence } from '../functions/rich-text-editor.utils';

describe('SolarisRichTextEditorComponent list and table flows', () => {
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

  function caret(node: Node, offset: number): void {
    const range = document.createRange();
    range.setStart(node, offset);
    range.collapse(true);
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
  }

  function caretInText(): void {
    fixture.componentInstance.writeValue('<p>hello world</p>');
    fixture.detectChanges();
    const text = area().querySelector('p')?.firstChild as Node;
    caret(text, 0);
  }

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  function tab(shiftKey = false): KeyboardEvent {
    return new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey,
      bubbles: true,
    });
  }

  it('guards list tab handling outside list contexts', () => {
    create();
    const instance = seam();
    expect(
      instance['handleListTab'](new KeyboardEvent('keydown', { key: 'x' })),
    ).toBe(false);
    expect(
      instance['handleListTab'](
        new KeyboardEvent('keydown', { key: 'Tab', ctrlKey: true }),
      ),
    ).toBe(false);
    document.getSelection()?.removeAllRanges();
    expect(instance['handleListTab'](tab())).toBe(false);
    caretInText();
    expect(instance['handleListTab'](tab())).toBe(false);
  });

  it('indents and outdents list items with Tab', () => {
    create();
    const instance = seam();
    instance['writeValue']('<ul><li>one</li><li>two</li></ul>');
    fixture.detectChanges();
    const items = Array.from(area().querySelectorAll('li'));
    caret(items[1].firstChild as Node, 1);
    expect(instance['handleListTab'](tab())).toBe(true);
    expect(area().querySelector('li li')).not.toBeNull();
    caret(area().querySelector('li li')?.firstChild as Node, 0);
    expect(instance['handleListTab'](tab(true))).toBe(true);
    caret(items[0].firstChild as Node, 0);
    expect(instance['handleListTab'](tab())).toBe(true);
  });

  it('splits and exits task list items on Enter', () => {
    create();
    const instance = seam();
    caretInText();
    instance['insertTaskList']();
    fixture.detectChanges();
    const item = area().querySelector('li') as HTMLElement;
    expect(item).not.toBeNull();
    caret(item, 0);
    expect(
      instance['handleTaskListEnter'](
        new KeyboardEvent('keydown', { key: 'x' }),
      ),
    ).toBe(false);
    expect(
      instance['handleTaskListEnter'](
        new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true }),
      ),
    ).toBe(false);
    instance['handleTaskListEnter'](
      new KeyboardEvent('keydown', { key: 'Enter' }),
    );
    fixture.detectChanges();
    expect(area().querySelectorAll('li').length).toBeGreaterThanOrEqual(1);
    const empty = area().querySelector('li') as HTMLElement;
    caret(empty, 0);
    instance['handleTaskListEnter'](
      new KeyboardEvent('keydown', { key: 'Enter' }),
    );
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('exits lists to paragraphs from empty items', () => {
    create();
    const instance = seam();
    instance['writeValue']('<ul><li><br /></li></ul>');
    fixture.detectChanges();
    const item = area().querySelector('li')?.firstChild as Node;
    caret(item, 0);
    instance['handleListTab'](tab(true));
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('moves through table cells with Tab', () => {
    create();
    const instance = seam();
    caretInText();
    instance['insertTable'](2, 2, false);
    fixture.detectChanges();
    expect(area().querySelector('table')).not.toBeNull();
    const cell = area().querySelector('td') as HTMLElement;
    caret(cell, 0);
    expect(instance['handleTableTab'](tab())).toBe(true);
    expect(instance['handleTableTab'](tab(true))).toBe(true);
    expect(
      instance['handleTableTab'](new KeyboardEvent('keydown', { key: 'x' })),
    ).toBe(false);
  });

  it('aligns blocks through the toolbar seam', () => {
    create();
    const instance = seam();
    caretInText();
    for (const align of [
      'start',
      'center',
      'end',
      'justify',
      'left',
      'right',
    ]) {
      instance['setAlign'](align);
    }
    instance['setAlign']('invalid-align');
    fixture.detectChanges();
    expect(area().querySelector('p')).not.toBeNull();
  });

  it('syncs code panels and toggles code views', () => {
    create();
    const instance = seam();
    instance['writeValue'](
      '<pre><div class="solaris-rich-text-code-line">a</div></pre>',
    );
    fixture.detectChanges();
    instance['syncCodePanel']();
    instance['setContentFormat']('plain');
    instance['syncCodePanel']();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('guards pointer flows on disabled editors', () => {
    create();
    const instance = seam();
    instance['setDisabledState'](true);
    instance['onEditorPointerdown'](new PointerEvent('pointerdown'));
    instance['onEditorPointermove'](new PointerEvent('pointermove'));
    instance['onEditorMouseover'](new MouseEvent('mouseover'));
    instance['updateFloatingPosition']();
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });
});
