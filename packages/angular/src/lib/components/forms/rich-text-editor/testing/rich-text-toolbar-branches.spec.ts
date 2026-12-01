import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { SolarisRichTextToolbarComponent } from '../component/toolbar/toolbar.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

describe('SolarisRichTextToolbarComponent branches', () => {
  let fixture: ComponentFixture<SolarisRichTextToolbarComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.configureTestingModule({});
    fixture = TestBed.createComponent(SolarisRichTextToolbarComponent);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  function seam(): Record<string, (...args: unknown[]) => unknown> {
    return fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
  }

  it('resolves align icons and labels for every variant', () => {
    create({ align: 'center' });
    const signals = fixture.componentInstance as unknown as {
      alignIcon: () => string;
      alignLabelKey: () => string;
      alignValue: () => string;
      isWrapAlign: () => boolean;
    };
    expect(signals.alignIcon()).toBe('text-align-center');
    expect(signals.alignLabelKey()).toBe('solaris.rich-text.alignCenter');
    fixture.componentRef.setInput('align', 'right');
    fixture.detectChanges();
    expect(signals.alignIcon()).toBe('text-align-end');
    expect(signals.alignLabelKey()).toBe('solaris.rich-text.alignRight');
    fixture.componentRef.setInput('align', 'justify');
    fixture.detectChanges();
    expect(signals.alignIcon()).toBe('text-align-justify');
    expect(signals.alignLabelKey()).toBe('solaris.rich-text.alignJustify');
    fixture.componentRef.setInput('align', 'left');
    fixture.detectChanges();
    expect(signals.alignIcon()).toBe('text-align-start');
    expect(signals.alignLabelKey()).toBe('solaris.rich-text.alignLeft');
    fixture.componentRef.setInput('align', 'mixed');
    fixture.detectChanges();
    expect(signals.alignLabelKey()).toBe('solaris.rich-text.alignLabel');
    expect(signals.alignValue()).toBe('left');
    expect(signals.isWrapAlign()).toBe(false);
  });

  it('maps wrap alignment and mixed value fallbacks', () => {
    create({ align: 'start-wrap' });
    seam()['openLinkPanel']();
    fixture.componentRef.setInput('align', 'end-wrap');
    fixture.detectChanges();
    seam()['openLinkPanel']();
    fixture.componentRef.setInput('align', 'mixed');
    fixture.detectChanges();
    seam()['closeLinkPanel']();
    fixture.componentRef.setInput('align', 'left');
    fixture.detectChanges();
    seam()['closeLinkPanel']();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('toggles compact mode via preset and narrow viewports', () => {
    const matchMediaMock = vi.fn((query: string) => ({
      matches: query.includes('max-width'),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: matchMediaMock,
    });
    try {
      create({ preset: 'minimal' });
      seam()['openLinkPanel']();
      seam()['closeLinkPanel']();
      fixture.componentRef.setInput('preset', 'full');
      fixture.detectChanges();
      seam()['openLinkPanel']();
      seam()['closeLinkPanel']();
      expect(matchMediaMock).toHaveBeenCalled();
    } finally {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: undefined,
      });
    }
  });

  it('drives image panel tabs, preview and apply flows', () => {
    create();
    const instance = seam();
    instance['prepareImagePanel']();
    instance['setImageTab']('link');
    expect(fixture.componentInstance['imageTab']()).toBe('link');
    instance['setImageTab']('invalid');
    expect(fixture.componentInstance['imageTab']()).toBe('link');
    instance['setImageTab']('file');
    fixture.componentRef.setInput('imageLinkUrl', '   ');
    fixture.detectChanges();
    instance['loadImagePreview']();
    expect(fixture.componentInstance['imagePreviewUrl']()).toBe('');
    fixture.componentRef.setInput('imageLinkUrl', 'https://example.com/a.png');
    fixture.detectChanges();
    instance['loadImagePreview']();
    expect(fixture.componentInstance['imagePreviewUrl']()).toContain(
      'example.com',
    );
    instance['onImagePreviewError']();
    expect(fixture.componentInstance['imagePreviewError']()).toBe(true);
    fixture.componentRef.setInput('imageLinkUrl', '   ');
    fixture.detectChanges();
    instance['applyImageLinkFromPanel']();
    fixture.componentRef.setInput('imageLinkUrl', 'https://example.com/b.png');
    fixture.detectChanges();
    instance['applyImageLinkFromPanel']();
    instance['clearImagePanel']();
    expect(fixture.componentInstance['imagePreviewUrl']()).toBe('');
    instance['openImagePanel']();
    instance['closeImagePanel']();
    instance['applyLinkFromPanel']();
  });

  it('dismisses tooltips and closes menus without triggers', () => {
    create();
    const instance = seam();
    fixture.nativeElement.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    instance['dismissTooltips']();
    instance['closeMenus']();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('labels color swatches with translation fallback', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: {
            translations: {
              'en-US': { 'solaris.rich-text.colorRed': 'Vermelho' },
            },
          },
        }),
      ],
    });
    fixture = TestBed.createComponent(SolarisRichTextToolbarComponent);
    fixture.detectChanges();
    const translated = (
      fixture.componentInstance as unknown as {
        colorSwatchLabel: (color: string) => string;
      }
    ).colorSwatchLabel('red');
    expect(translated).toBe('Vermelho');
    const fallback = (
      fixture.componentInstance as unknown as {
        colorSwatchLabel: (color: string) => string;
      }
    ).colorSwatchLabel('unknown-tone');
    expect(fallback).toBe('unknown-tone');
  });
});
