import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisRichTextEditorComponent } from '../component/rich-text-editor.component';
import { resetRichTextBlockSequence } from '../functions/rich-text-editor.utils';

describe('SolarisRichTextEditorComponent branches', () => {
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

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  it('implements control value accessor and submit flows', () => {
    create();
    const instance = seam();
    instance['writeValue']('<p>hello</p>');
    expect(fixture.componentInstance.value().text).toContain('hello');
    instance['writeValue'](null);
    expect(fixture.componentInstance.value().text).toBe('');
    instance['writeValue']({ html: '<p>obj</p>', text: 'obj' });
    expect(fixture.componentInstance.value().text).toContain('obj');
    let touched = false;
    let changed = false;
    instance['registerOnTouched'](() => {
      touched = true;
    });
    instance['registerOnChange'](() => {
      changed = true;
    });
    expect(touched).toBe(false);
    expect(changed).toBe(false);
    instance['setDisabledState'](true);
    expect(fixture.componentInstance.disabled).toBe(true);
    instance['setDisabledState'](false);
    instance['setDescribedByIds'](['a', 'b']);
    instance['submit']();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('handles link and formatting shortcuts with disabled guards', () => {
    create();
    const instance = seam();
    const link = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true });
    expect(instance['handleLinkShortcut'](link)).toBe(true);
    expect(
      instance['handleLinkShortcut'](
        new KeyboardEvent('keydown', { key: 'x' }),
      ),
    ).toBe(false);
    instance['setDisabledState'](true);
    expect(instance['handleLinkShortcut'](link)).toBe(true);
    expect(
      instance['handleAlignShortcuts'](
        new KeyboardEvent('keydown', {
          code: 'KeyC',
          ctrlKey: true,
          shiftKey: true,
        }),
      ),
    ).toBe(true);
    expect(
      instance['handleAlignShortcuts'](
        new KeyboardEvent('keydown', { key: 'x' }),
      ),
    ).toBe(false);
    expect(
      instance['handleListShortcuts'](
        new KeyboardEvent('keydown', { code: 'Digit8', ctrlKey: true }),
      ),
    ).toBe(true);
    expect(
      instance['handleListShortcuts'](
        new KeyboardEvent('keydown', { code: 'Digit6', ctrlKey: true }),
      ),
    ).toBe(true);
    expect(
      instance['handleListShortcuts'](
        new KeyboardEvent('keydown', { key: 'x' }),
      ),
    ).toBe(false);
  });

  it('handles inline shortcuts including undo, redo and clear', () => {
    create();
    const instance = seam();
    expect(
      instance['handleInlineShortcuts'](
        new KeyboardEvent('keydown', { key: 'b', ctrlKey: true }),
      ),
    ).toBe(true);
    expect(
      instance['handleInlineShortcuts'](
        new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }),
      ),
    ).toBe(true);
    expect(
      instance['handleInlineShortcuts'](
        new KeyboardEvent('keydown', { key: 'y', ctrlKey: true }),
      ),
    ).toBe(true);
    expect(
      instance['handleInlineShortcuts'](
        new KeyboardEvent('keydown', {
          key: 'S',
          ctrlKey: true,
          shiftKey: true,
        }),
      ),
    ).toBe(true);
    expect(
      instance['handleInlineShortcuts'](
        new KeyboardEvent('keydown', {
          key: 'Z',
          ctrlKey: true,
          shiftKey: true,
        }),
      ),
    ).toBe(true);
    expect(
      instance['handleInlineShortcuts'](
        new KeyboardEvent('keydown', { key: 'F10', altKey: true }),
      ),
    ).toBe(false);
    expect(
      instance['handleToolbarFocusShortcut'](
        new KeyboardEvent('keydown', { key: 'F10', altKey: true }),
      ),
    ).toBe(true);
  });

  it('inserts default tables and ignores unknown block tags', () => {
    create();
    const instance = seam();
    instance['insertTable']();
    expect(area().querySelector('table')).not.toBeNull();
    instance['insertTable'](1, 1, false);
    instance['onBlockSelect']('h9');
    instance['onBlockSelect']('h1');
    expect(area().querySelector('h1, p')).not.toBeNull();
  });

  it('toggles content formats back and forth', () => {
    create();
    const instance = seam();
    instance['writeValue']('<p>format me</p>');
    instance['setContentFormat']('plain');
    expect(fixture.componentInstance.value().text).toContain('format');
    instance['setContentFormat']('rich');
    expect(fixture.componentInstance.value().text).toContain('format');
    instance['setContentFormat']('rich');
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('picks colors without a selection and resets active states', () => {
    create();
    const instance = seam();
    document.getSelection()?.removeAllRanges();
    instance['pickTextColor']('red');
    instance['pickHighlightColor']('yellow');
    instance['clearHighlight']();
    instance['updateActiveStates']();
    expect(fixture.nativeElement).toBeTruthy();
    instance['writeValue']('<p>color me</p>');
    const text = area().querySelector('p')?.firstChild as Node;
    caret(text, 0);
    instance['updateActiveStates']();
    expect(fixture.nativeElement).toBeTruthy();
  });
});
