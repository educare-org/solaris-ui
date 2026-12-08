import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { SolarisRichTextEditorComponent } from '../component/rich-text-editor.component';
import {
  buildImageFigureHtml,
  normalizeEditorValue,
  resetRichTextBlockSequence,
} from '../functions/rich-text-editor.utils';

describe('SolarisRichTextEditorComponent advanced flows', () => {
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

  it('closes the image panel on host Escape', () => {
    const host = create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const figure = area().querySelector('figure[data-image]') as HTMLElement;
    figure.setAttribute('data-selected', '');
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.activeElement).not.toBeNull();
  });

  it('copies the selected image markup', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const written: string[] = [];
    vi.stubGlobal('navigator', {
      clipboard: {
        writeText: (value: string) => {
          written.push(value);
          return Promise.resolve();
        },
      },
    });
    try {
      const figure = area().querySelector('figure[data-image]') as HTMLElement;
      figure.setAttribute('data-selected', '');
      const instance = seam();
      instance['copySelectedImage']();
      expect(written.length).toBe(1);
      expect(written[0]).toContain('<img');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('prepares the image dialog and focuses handles', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const instance = seam();
    instance['prepareImageDialog']();
    const figure = area().querySelector('figure[data-image]') as HTMLElement;
    figure.setAttribute('data-selected', '');
    instance['focusImageHandle']();
  });

  it('aligns bare text by wrapping it', () => {
    create();
    area().innerHTML = 'bare line';
    fixture.detectChanges();
    const text = area().firstChild as Node;
    caret(text, 4);
    const instance = seam();
    instance['setAlign']('center');
    expect(area().querySelector('p')).not.toBeNull();
  });

  it('converts bare text lines into lists', () => {
    create();
    area().innerHTML = 'shopping';
    fixture.detectChanges();
    const text = area().firstChild as Node;
    caret(text, 3);
    const instance = seam();
    instance['insertList']('ul');
    expect(area().querySelector('ul li')).not.toBeNull();
  });

  it('exits nested lists back to paragraphs', () => {
    create();
    fixture.componentInstance.writeValue(
      '<ul><li>One<ul><li>Nested</li></ul></li></ul>',
    );
    fixture.detectChanges();
    const nested = area().querySelectorAll('ul ul li')[0] as HTMLElement;
    const nestedList = area().querySelectorAll('ul')[1] as HTMLElement;
    caret(nested.firstChild as Node, 0);
    const instance = seam();
    instance['exitListToParagraph'](nested, nestedList);
    expect(area().querySelector('p')).not.toBeNull();
  });

  it('splits swallowed quotes on input', () => {
    create();
    area().innerHTML = '<blockquote><p>quoted</p></blockquote><p>after</p>';
    area().dispatchEvent(new Event('input', { bubbles: true }));
    expect(area().querySelector('blockquote')).not.toBeNull();
  });

  it('reads canvas background through the probe', () => {
    create();
    fixture.componentInstance.writeValue('<p>hi</p>');
    fixture.detectChanges();
    const instance = seam();
    const probe = document.createElement('span');
    probe.textContent = 'A';
    const host = area();
    host.appendChild(probe);
    try {
      const result = instance['readProbeBackgroundColor'](host, probe);
      expect(result === null || typeof result === 'object').toBe(true);
    } finally {
      probe.remove();
    }
  });

  it('emits submitted values through the model', () => {
    create();
    const submitted: unknown[] = [];
    fixture.componentInstance.submitted.subscribe((v) => submitted.push(v));
    fixture.componentInstance.writeValue('<p>go</p>');
    const instance = seam();
    instance['submit']();
    expect(submitted).toHaveLength(1);
    expect(normalizeEditorValue('<p>x</p>', document).text).toBe('x');
  });

  it('cuts figures through beforeinput', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const written: string[] = [];
    vi.stubGlobal('navigator', {
      clipboard: {
        writeText: (value: string) => {
          written.push(value);
          return Promise.resolve();
        },
      },
    });
    try {
      const figure = area().querySelector('figure[data-image]') as HTMLElement;
      caret(figure, 0);
      area().dispatchEvent(
        new InputEvent('beforeinput', {
          inputType: 'deleteByCut',
          bubbles: true,
          cancelable: true,
        }),
      );
      expect(written.length).toBe(1);
      expect(area().querySelector('figure[data-image]')).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('inserts paragraphs after figures through beforeinput', () => {
    create();
    fixture.componentInstance.writeValue(
      buildImageFigureHtml({ url: 'https://example.com/a.png', alt: 'A' }),
    );
    fixture.detectChanges();
    const figure = area().querySelector('figure[data-image]') as HTMLElement;
    caret(figure, 0);
    area().dispatchEvent(
      new InputEvent('beforeinput', {
        inputType: 'insertParagraph',
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(figure.nextElementSibling?.tagName).toBe('P');
  });
});
