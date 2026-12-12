import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisIconComponent } from '../component/solaris-icon.component';
import { provideSolarisIcons } from '../../../services/icon/provider/provide-solaris-icons';
import { provideSolarisIconConsumption } from '../../../services/icon/provider/provide-solaris-icon-consumption';
import type { SolarisIconResolutionDiagnostic } from '../../../services/icon/service/solaris-icon-resolution';
import { SOLARIS_ICON_CHECK } from '@educarehq/solaris-ui/icons';

describe('SolarisIcon strict + selective consumption', () => {
  it('should fall back to outline with a variant-fallback diagnostic for a provisioned concept', () => {
    const events: SolarisIconResolutionDiagnostic[] = [];
    TestBed.configureTestingModule({
      providers: [
        provideSolarisIcons({ icons: [SOLARIS_ICON_CHECK] }),
        provideSolarisIconConsumption({
          onDiagnostic: (event) => events.push(event),
        }),
      ],
    });

    const fixture = TestBed.createComponent(SolarisIconComponent);
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('variant', 'solid');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.hasAttribute('data-unavailable')).toBe(false);
    expect(host.getAttribute('data-effective-variant')).toBe('outline');
    expect(fixture.nativeElement.querySelector('svg')).toBeTruthy();
    expect(fixture.componentInstance.isFallback()).toBe(true);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      code: 'solaris.icon.variant-fallback',
      concept: 'check',
      requested: 'solid',
      resolved: 'outline',
      strict: false,
    });
  });

  it('should render nothing with an unavailable marker and a variant-unavailable diagnostic in strict mode', () => {
    const events: SolarisIconResolutionDiagnostic[] = [];
    TestBed.configureTestingModule({
      providers: [
        provideSolarisIcons({ icons: [SOLARIS_ICON_CHECK] }),
        provideSolarisIconConsumption({
          strict: true,
          onDiagnostic: (event) => events.push(event),
        }),
      ],
    });

    const fixture = TestBed.createComponent(SolarisIconComponent);
    fixture.componentRef.setInput('name', 'check');
    fixture.componentRef.setInput('variant', 'solid');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(fixture.nativeElement.querySelector('svg')).toBeNull();
    expect(host.getAttribute('data-unavailable')).toBe('');
    expect(fixture.componentInstance.isFallback()).toBe(false);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      code: 'solaris.icon.variant-unavailable',
      concept: 'check',
      requested: 'solid',
      resolved: null,
      strict: true,
    });
  });

  it('should render nothing with an unregistered-concept diagnostic for a known but unprovisioned concept in strict mode', () => {
    const events: SolarisIconResolutionDiagnostic[] = [];
    TestBed.configureTestingModule({
      providers: [
        provideSolarisIcons({ icons: [SOLARIS_ICON_CHECK] }),
        provideSolarisIconConsumption({
          strict: true,
          onDiagnostic: (event) => events.push(event),
        }),
      ],
    });

    const fixture = TestBed.createComponent(SolarisIconComponent);
    fixture.componentRef.setInput('name', 'bookmark');
    fixture.componentRef.setInput('variant', 'solid');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(fixture.nativeElement.querySelector('svg')).toBeNull();
    expect(host.getAttribute('data-unavailable')).toBe('');
    expect(fixture.componentInstance.isFallback()).toBe(false);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      code: 'solaris.icon.unregistered-concept',
      concept: 'bookmark',
      requested: 'solid',
      resolved: null,
      strict: true,
    });
  });
});
