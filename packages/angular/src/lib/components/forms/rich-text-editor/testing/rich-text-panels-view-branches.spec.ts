import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisRichTextCodePanelComponent } from '../component/code-panel/code-panel.component';
import { SolarisRichTextImagePanelComponent } from '../component/image-panel/image-panel.component';
import { SolarisRichTextViewComponent } from '../component/view/view.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';
import { resetRichTextBlockSequence } from '../functions/rich-text-editor.utils';

describe('SolarisRichText panels and view branches', () => {
  beforeEach(() => resetRichTextBlockSequence());

  it('labels code languages with auto, plain text and fallback paths', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: {
            translations: {
              'en-US': {
                'solaris.rich-text.codeDetectLanguage': 'Detectar idioma',
              },
            },
          },
        }),
      ],
    });
    const fixture = TestBed.createComponent(SolarisRichTextCodePanelComponent);
    fixture.componentRef.setInput('top', 10);
    fixture.componentRef.setInput('left', 20);
    fixture.componentRef.setInput('language', 'auto');
    fixture.detectChanges();
    const labeled = fixture.componentInstance as unknown as {
      codeLanguageLabel: (id: string, fallback: string) => string;
    };
    expect(labeled.codeLanguageLabel('auto', 'Auto')).toBe('Detectar idioma');
    expect(labeled.codeLanguageLabel('text', 'Plain')).toBe('PlainText');
    expect(labeled.codeLanguageLabel('typescript', 'TS')).toBe('TS');
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('creates code and image panels with string boolean inputs', () => {
    TestBed.configureTestingModule({});
    const code = TestBed.createComponent(SolarisRichTextCodePanelComponent);
    code.componentRef.setInput('top', 1);
    code.componentRef.setInput('left', 2);
    code.componentRef.setInput('language', 'text');
    code.componentRef.setInput('lineNumbers', 'true');
    code.componentRef.setInput('disabled', '');
    code.componentRef.setInput('readOnly', 'false');
    code.detectChanges();
    expect(code.nativeElement).toBeTruthy();
  });

  it('creates image panel with sizing and boolean string inputs', () => {
    TestBed.configureTestingModule({});
    const panel: ComponentFixture<SolarisRichTextImagePanelComponent> =
      TestBed.createComponent(SolarisRichTextImagePanelComponent);
    panel.componentRef.setInput('top', 5);
    panel.componentRef.setInput('left', 6);
    panel.componentRef.setInput('align', 'center');
    panel.componentRef.setInput('bordered', 'true');
    panel.componentRef.setInput('width', 120);
    panel.componentRef.setInput('height', 80);
    panel.componentRef.setInput('resizing', '');
    panel.componentRef.setInput('disabled', 'false');
    panel.componentRef.setInput('readOnly', true);
    panel.detectChanges();
    expect(panel.nativeElement).toBeTruthy();
    panel.componentRef.setInput('align', 'mixed');
    panel.detectChanges();
    expect(panel.nativeElement).toBeTruthy();
  });

  it('sanitizes link targets, table scopes and task checkboxes in view', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(SolarisRichTextViewComponent);
    fixture.detectChanges();
    fixture.componentRef.setInput(
      'value',
      '<p><a href="https://example.com" target="_blank">ok</a> ' +
        '<a href="https://example.com" target="evil">bad</a> ' +
        '<a href="#anchor">anchor</a> <a href="notaurl">relative</a> ' +
        '<a href="">empty</a></p>' +
        '<table><tr><th scope="col">h</th><th scope="evil">x</th>' +
        '<td colspan="2">a</td><td colspan="9999">b</td>' +
        '<td rowspan="3">c</td></tr></table>' +
        '<ul><li><input type="checkbox" data-task-checkbox /> task</li>' +
        '<li><input type="text" /> nope</li></ul>',
    );
    fixture.detectChanges();
    const content = fixture.nativeElement.querySelector(
      '.solaris-rich-text-view-content',
    ) as HTMLElement;
    expect(content.querySelector('a[target="_blank"]')).not.toBeNull();
    expect(content.querySelector('a[target="evil"]')).toBeNull();
    expect(content.querySelector('input[data-task-checkbox]')).not.toBeNull();
    expect(content.querySelector('input[type="text"]')).toBeNull();
  });

  it('keeps safe image sources and drops unsafe ones in view', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(SolarisRichTextViewComponent);
    fixture.detectChanges();
    fixture.componentRef.setInput(
      'value',
      '<p><img src="https://example.com/a.png" alt="a" />' +
        '<img src="data:image/png;base64,AAA" alt="b" />' +
        '<img src="blob:https://example.com/x" alt="c" />' +
        '<img src="javascript:alert(1)" alt="evil" />' +
        '<img src="" alt="empty" />' +
        '<img src="notaurl" alt="rel" /></p>',
    );
    fixture.detectChanges();
    const content = fixture.nativeElement.querySelector(
      '.solaris-rich-text-view-content',
    ) as HTMLElement;
    expect(
      content.querySelector('img[src="https://example.com/a.png"]'),
    ).not.toBeNull();
    expect(content.innerHTML).not.toContain('javascript:');
  });

  it('handles comments, deny tags and unwrapped divs in view', () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(SolarisRichTextViewComponent);
    fixture.detectChanges();
    fixture.componentRef.setInput(
      'value',
      '<!-- hidden --><div><p>wrapped</p></div>' +
        '<div class="solaris-rich-text-code-line">code</div>' +
        '<script>alert(1)</script><p>after</p>',
    );
    fixture.detectChanges();
    const content = fixture.nativeElement.querySelector(
      '.solaris-rich-text-view-content',
    ) as HTMLElement;
    expect(content.innerHTML).not.toContain('hidden');
    expect(content.querySelector('script')).toBeNull();
    expect(content.textContent).toContain('after');
  });
});
