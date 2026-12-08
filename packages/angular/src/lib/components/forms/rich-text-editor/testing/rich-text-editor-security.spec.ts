// @vitest-environment jsdom
import { TestBed, type ComponentFixture } from '@angular/core/testing';

import { SolarisRichTextEditorComponent } from '../component/rich-text-editor.component';
import { resetRichTextBlockSequence } from '../functions/rich-text-editor.utils';

const S01_PAYLOAD =
  '<img src=x alt=audit onerror=globalThis.__solarisAuditExecuted=1>';

function areaOf(
  fixture: ComponentFixture<SolarisRichTextEditorComponent>,
): HTMLElement {
  return fixture.nativeElement.querySelector(
    '.solaris-rich-text-editor-area',
  ) as HTMLElement;
}

function pasteEvent(html: string, text: string): Event {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: {
      getData: (type: string): string =>
        type === 'text/html' ? html : type === 'text/plain' ? text : '',
    },
  });
  return event;
}

function dropEvent(html: string, text: string): Event {
  const event = new Event('drop', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', {
    value: {
      getData: (type: string): string =>
        type === 'text/html' ? html : type === 'text/plain' ? text : '',
      files: [],
    },
  });
  return event;
}

describe('SolarisRichTextEditorComponent security boundaries', () => {
  let fixture: ComponentFixture<SolarisRichTextEditorComponent>;

  beforeEach(() => resetRichTextBlockSequence());

  function create(): HTMLElement {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(SolarisRichTextEditorComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('neutralizes untrusted HTML written through writeValue', () => {
    create();
    const emitted: string[] = [];
    fixture.componentInstance.htmlChange.subscribe((html) =>
      emitted.push(html),
    );
    fixture.componentInstance.writeValue(`<p>hi</p>${S01_PAYLOAD}`);
    const area = areaOf(fixture);
    expect(area.innerHTML).not.toContain('onerror');
    expect(area.querySelector('figure[data-image]')).not.toBeNull();
    expect(fixture.componentInstance.value().html).not.toContain('onerror');
    expect(emitted.join('')).not.toContain('onerror');
  });

  it('neutralizes untrusted HTML written as a value object', () => {
    create();
    fixture.componentInstance.writeValue({
      html: `<p>hi</p>${S01_PAYLOAD}`,
      text: 'hi',
      blocks: [],
      version: 1,
    });
    expect(fixture.componentInstance.value().html).not.toContain('onerror');
    expect(areaOf(fixture).innerHTML).not.toContain('onerror');
  });

  it('neutralizes programmatic value updates painted into the editor', () => {
    create();
    fixture.componentInstance.value.set({
      html: `<p>hi</p>${S01_PAYLOAD}`,
      text: 'hi',
      blocks: [],
      version: 1,
    } as never);
    fixture.detectChanges();
    expect(areaOf(fixture).innerHTML).not.toContain('onerror');
  });

  it('intercepts pasted html before it reaches the live DOM', () => {
    create();
    const area = areaOf(fixture);
    const event = pasteEvent(
      `<p>pasted</p>${S01_PAYLOAD}<script>alert(1)</script>`,
      'pasted',
    );
    area.dispatchEvent(event);
    fixture.detectChanges();
    expect(event.defaultPrevented).toBe(true);
    expect(area.innerHTML).not.toContain('onerror');
    expect(area.innerHTML).not.toContain('<script');
    expect(area.innerHTML).toContain('pasted');
    expect(area.querySelector('figure[data-image]')).not.toBeNull();
    expect(fixture.componentInstance.value().html).not.toContain('onerror');
  });

  it('inserts pasted text as text, never as markup', () => {
    create();
    const area = areaOf(fixture);
    area.dispatchEvent(pasteEvent('', '<img src=x onerror=alert(1)>'));
    fixture.detectChanges();
    expect(area.querySelector('img')).toBeNull();
    expect(area.textContent).toContain('<img src=x onerror=alert(1)>');
  });

  it('pastes plain text in plain mode without interpreting markup', () => {
    create();
    fixture.componentInstance.contentFormat.set('plain');
    const area = areaOf(fixture);
    area.dispatchEvent(pasteEvent('<p><strong>rich</strong></p>', 'rich'));
    fixture.detectChanges();
    expect(area.innerHTML).not.toContain('<strong>');
    expect(fixture.componentInstance.value().text).toContain('rich');
  });

  it('intercepts external drops before insertion', () => {
    create();
    const area = areaOf(fixture);
    const event = dropEvent(`<p>dropped</p>${S01_PAYLOAD}`, 'dropped');
    area.dispatchEvent(event);
    fixture.detectChanges();
    expect(event.defaultPrevented).toBe(true);
    expect(area.innerHTML).not.toContain('onerror');
    expect(area.innerHTML).toContain('dropped');
  });

  it('lets internal text moves use the native flow', () => {
    create();
    fixture.componentInstance.writeValue('<p>move me</p>');
    fixture.detectChanges();
    const area = areaOf(fixture);
    area.dispatchEvent(new Event('dragstart', { bubbles: true }));
    const event = dropEvent('<p>move me</p>', 'move me');
    area.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it('rejects pastes that exceed maxLength', () => {
    create();
    fixture.componentRef.setInput('maxLength', 5);
    fixture.componentInstance.writeValue('<p>abc</p>');
    fixture.detectChanges();
    const area = areaOf(fixture);
    area.dispatchEvent(pasteEvent('', 'defghijk'));
    fixture.detectChanges();
    expect(fixture.componentInstance.value().text).toBe('abc');
  });

  it('supports undo after an intercepted paste', () => {
    create();
    fixture.componentInstance.writeValue('<p>before</p>');
    fixture.detectChanges();
    areaOf(fixture).dispatchEvent(pasteEvent('<p>after</p>', 'after'));
    fixture.detectChanges();
    expect(fixture.componentInstance.value().text).toContain('after');
    fixture.componentInstance['undo']();
    fixture.detectChanges();
    expect(fixture.componentInstance.value().text).toBe('before');
  });

  it('emits sanitized html through ControlValueAccessor and submit', () => {
    create();
    const changed: string[] = [];
    const submitted: string[] = [];
    fixture.componentInstance.registerOnChange((value) =>
      changed.push(value.html),
    );
    fixture.componentInstance.submitted.subscribe((value) =>
      submitted.push(value.html),
    );
    areaOf(fixture).dispatchEvent(pasteEvent(S01_PAYLOAD, 'x'));
    fixture.detectChanges();
    fixture.componentInstance.submit();
    expect(changed.join('')).not.toContain('onerror');
    expect(submitted.join('')).not.toContain('onerror');
  });
});
