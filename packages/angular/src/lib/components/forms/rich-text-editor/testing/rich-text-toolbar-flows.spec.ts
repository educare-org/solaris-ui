import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisRichTextEditorComponent } from '../component/rich-text-editor.component';
import {
  normalizeEditorValue,
  resetRichTextBlockSequence,
} from '../functions/rich-text-editor.utils';

describe('SolarisRichTextEditorComponent toolbar flows', () => {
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

  function caret(
    node: Node,
    offset: number,
    end?: { node: Node; offset: number },
  ): void {
    const range = document.createRange();
    range.setStart(node, offset);
    if (end) {
      range.setEnd(end.node, end.offset);
    } else {
      range.collapse(true);
    }
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
  }

  function caretInText(): void {
    fixture.componentInstance.writeValue('<p>hello world</p>');
    fixture.detectChanges();
    const text = area().querySelector('p')?.firstChild as Node;
    caret(text, 0);
  }

  it('toggles inline marks on a selection', () => {
    create();
    caretInText();
    const instance = seam();
    const text = area().querySelector('p')?.firstChild as Node;
    caret(text, 0, { node: text, offset: 5 });
    instance['toggleInline']('strong');
    expect(area().querySelector('strong')).not.toBeNull();
    instance['toggleInlineCode']();
    instance['toggleSubscript']();
    instance['toggleSuperscript']();
    instance['clearFormatting']();
    expect(fixture.componentInstance.value().text).toContain('hello');
  });

  it('applies and clears colors', () => {
    create();
    caretInText();
    const instance = seam();
    const text = area().querySelector('p')?.firstChild as Node;
    caret(text, 0, { node: text, offset: 5 });
    instance['setColor']('red');
    expect(area().innerHTML).toContain('red');
    instance['setHighlight']('yellow');
    instance['clearHighlight']();
    instance['setColor']('default');
    expect(fixture.componentInstance.value().text).toContain('hello');
  });

  it('aligns blocks including wrapped figures', () => {
    create();
    caretInText();
    const instance = seam();
    for (const align of ['start', 'center', 'end', 'justify']) {
      instance['setAlign'](align);
    }
    instance['setAlign']('invalid');
    expect(fixture.componentInstance.value().text).toContain('hello');
  });

  it('inserts bullet, ordered, and task lists', () => {
    create();
    caretInText();
    const instance = seam();
    instance['insertList']('ul');
    expect(area().querySelector('ul')).not.toBeNull();
    caretInText();
    instance['insertList']('ol');
    expect(area().querySelector('ol')).not.toBeNull();
    caretInText();
    instance['insertTaskList']();
    expect(area().querySelector('ul[data-task-list]')).not.toBeNull();
  });

  it('applies links from the popover state', () => {
    create();
    caretInText();
    const instance = seam();
    instance['prepareLinkPopover']();
    const text = area().querySelector('p')?.firstChild as Node;
    caret(text, 0, { node: text, offset: 5 });
    const linkUrl = instance['linkUrl'] as unknown as {
      set: (value: string) => void;
    };
    const linkText = instance['linkText'] as unknown as {
      set: (value: string) => void;
    };
    linkUrl.set('https://example.com');
    linkText.set('Example');
    instance['applyLink']();
    expect(area().querySelector('a')?.getAttribute('href')).toBe(
      'https://example.com',
    );
    linkUrl.set('javascript:alert(1)');
    instance['applyLink']();
  });

  it('inserts tables with default and custom sizes', () => {
    create();
    caretInText();
    const instance = seam();
    instance['insertTable']();
    expect(area().querySelector('table')).not.toBeNull();
    caretInText();
    instance['insertTable'](2, 2, false);
    instance['insertTable'](99, 99, true);
    expect(area().querySelectorAll('table').length).toBeGreaterThan(0);
  });

  it('undoes and redoes committed changes', () => {
    create();
    const instance = seam();
    instance['commitValue'](normalizeEditorValue('<p>one</p>', document));
    instance['commitValue'](normalizeEditorValue('<p>two</p>', document));
    instance['undo']();
    expect(fixture.componentInstance.value().text).toBe('one');
    instance['redo']();
    expect(fixture.componentInstance.value().text).toBe('two');
    instance['undo']();
    instance['undo']();
    instance['redo']();
    instance['redo']();
    expect(fixture.componentInstance.value().text).toBe('two');
  });

  it('inserts fields and submits plain text', () => {
    create();
    caretInText();
    const instance = seam();
    instance['setContentFormat']('plain');
    instance['insertField']({ kind: 'text', label: 'Name', id: 'name' });
    expect(area().textContent).toContain('Name');
  });
});
