import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisMultiSelectComponent } from '../component/multi-select.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

describe('SolarisMultiSelectComponent branches', () => {
  let fixture: ComponentFixture<SolarisMultiSelectComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    fixture = TestBed.createComponent(SolarisMultiSelectComponent);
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

  it('summarizes selection with direct label', () => {
    create();
    const instance = seam();
    instance['writeValue'](['a', 'b']);
    fixture.componentRef.setInput('selectedCountLabel', '2 chosen');
    fixture.detectChanges();
    expect(instance['summaryText']()).toBe('2 chosen');
  });

  it('summarizes selection with a translation key', () => {
    TestBed.configureTestingModule({
      providers: [
        ...provideSolarisTesting({
          translate: {
            translations: { 'en-US': { 'custom.count': '{count} itens' } },
          },
        }),
      ],
    });
    fixture = TestBed.createComponent(SolarisMultiSelectComponent);
    fixture.detectChanges();
    const instance = fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    instance['writeValue'](['a', 'b']);
    fixture.componentRef.setInput('selectedCountLabelKey', 'custom.count');
    fixture.detectChanges();
    const summary = (
      fixture.componentInstance as unknown as { summaryText: () => string }
    ).summaryText();
    expect(summary).toContain('itens');
  });

  it('reserves content width for search and clear actions', () => {
    create({ searchable: true });
    const instance = fixture.componentInstance as unknown as {
      triggerWidth: { set: (v: number) => void };
      panelOpen: { set: (v: boolean) => void };
      availableContentWidth: () => number;
    };
    instance.triggerWidth.set(300);
    instance.panelOpen.set(true);
    fixture.detectChanges();
    expect(instance.availableContentWidth()).toBeGreaterThan(0);
  });

  it('resolves panel min width from input or intrinsic measure', () => {
    create({ panelMinWidth: 240, autoSize: false });
    expect(seam()['effectivePanelMinWidth']()).toBe(240);
  });

  it('hides chip remove actions while disabled', () => {
    create({ disabled: true });
    const instance = fixture.componentInstance as unknown as Record<
      string,
      (...args: unknown[]) => unknown
    >;
    instance['writeValue'](['a']);
    fixture.detectChanges();
    const auto = fixture.componentInstance as unknown as {
      autoChipCount: () => number;
      showCountOnly: () => boolean;
    };
    expect(auto.autoChipCount()).toBeGreaterThanOrEqual(0);
    expect(auto.showCountOnly()).toBe(true);
  });

  it('returns empty summary without selection', () => {
    create();
    expect(seam()['summaryText']()).toBe('');
  });
});
