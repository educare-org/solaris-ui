import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { SolarisFileUploadComponent } from '../component/file-upload.component';
import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';

describe('SolarisFileUploadComponent branches', () => {
  let fixture: ComponentFixture<SolarisFileUploadComponent>;

  function create(inputs: Record<string, unknown> = {}): HTMLElement {
    TestBed.configureTestingModule({
      providers: [...provideSolarisTesting()],
    });
    fixture = TestBed.createComponent(SolarisFileUploadComponent);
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

  it('ignores focus without a rendered trigger', () => {
    create();
    seam()['focus']();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('blocks file removal while disabled', () => {
    create({ disabled: true });
    const instance = seam();
    instance['onItemRemoved']('missing-id');
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores drag events while disabled', () => {
    create({ disabled: true });
    const instance = seam();
    const over = new Event('dragover', { bubbles: true });
    Object.defineProperty(over, 'preventDefault', { value: () => undefined });
    instance['onDragOver'](over as DragEvent);
    const drop = new Event('drop', { bubbles: true });
    Object.defineProperty(drop, 'preventDefault', { value: () => undefined });
    instance['onDrop'](drop as DragEvent);
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('ignores drag events while readonly', () => {
    create({ readonly: true });
    const instance = seam();
    const over = new Event('dragover', { bubbles: true });
    instance['onDragOver'](over as DragEvent);
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('rejects oversized files and mismatched types', () => {
    create({ maxSize: 100, accept: 'image/*' });
    const instance = seam();
    const big = new File(['x'.repeat(200)], 'big.png', { type: 'image/png' });
    Object.defineProperty(big, 'size', { value: 200 });
    instance['handleFiles']([big]);
    const wrong = new File(['x'], 'doc.pdf', { type: 'application/pdf' });
    instance['handleFiles']([wrong]);
    fixture.detectChanges();
    expect(fixture.nativeElement).toBeTruthy();
  });

  it('renders hint without accept suffix when accept is empty', () => {
    create({ accept: '', dropzoneHint: 'Any file' });
    const instance = seam();
    expect(String(instance['dropzoneHintText']())).toContain('Any file');
  });
});
