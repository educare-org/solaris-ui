import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { provideSolarisTesting } from '../../../../testing/provide-solaris-testing';
import { provideSolaris } from '../../../../providers/provide-solaris';
import { SOLARIS_BUILT_IN_ICONS } from '../../../../services/icon/icons/solaris-built-in-icons';
import { SolarisSegmentedControlComponent } from '../component/segmented-control.component';
import { SolarisSegmentedItemComponent } from '../item/segmented-item.component';

type OutputSink = {
  subscribe: (fn: (value: unknown) => void) => unknown;
};

function controlOf(
  fixture: ComponentFixture<unknown>,
): SolarisSegmentedControlComponent {
  return fixture.debugElement.query(By.css('solaris-segmented-control'))
    .componentInstance as SolarisSegmentedControlComponent;
}

function clickItem(fixture: ComponentFixture<unknown>, index: number): void {
  const items = fixture.debugElement.queryAll(By.css('solaris-segmented-item'));
  (items[index].nativeElement as HTMLElement).click();
  fixture.detectChanges();
}

function baseProviders(): unknown[] {
  return [
    ...provideSolarisTesting(),
    ...provideSolaris({ icons: { extraIcons: SOLARIS_BUILT_IN_ICONS } }),
  ];
}

describe('SolarisSegmentedControlComponent adversarial', () => {
  describe('repeated activation', () => {
    @Component({
      standalone: true,
      selector: 'solaris-adv-repeat-host',
      imports: [
        SolarisSegmentedControlComponent,
        SolarisSegmentedItemComponent,
      ],
      template: `
        <solaris-segmented-control>
          <solaris-segmented-item value="a">A</solaris-segmented-item>
          <solaris-segmented-item value="b">B</solaris-segmented-item>
        </solaris-segmented-control>
      `,
    })
    class RepeatHost {}

    it('emits once per real change: double activation emits once, a-b-a emits three times', () => {
      TestBed.configureTestingModule({
        imports: [RepeatHost],
        providers: baseProviders(),
      });
      const fixture = TestBed.createComponent(RepeatHost);
      fixture.detectChanges();
      const control = controlOf(fixture);
      const out = control as unknown as Record<string, OutputSink>;
      expect(out['segmentedChange']).toBeTruthy();
      let segChanges = 0;
      out['segmentedChange'].subscribe(() => segChanges++);
      const readValue = (): unknown =>
        (control as unknown as { value: () => unknown }).value();

      clickItem(fixture, 0);
      clickItem(fixture, 0);
      expect(readValue()).toBe('a');
      expect(segChanges).toBe(1);
      clickItem(fixture, 1);
      clickItem(fixture, 0);
      expect(readValue()).toBe('a');
      expect(segChanges).toBe(3);
    });
  });

  describe('empty group', () => {
    @Component({
      standalone: true,
      selector: 'solaris-adv-empty-host',
      imports: [SolarisSegmentedControlComponent],
      template: `<solaris-segmented-control></solaris-segmented-control>`,
    })
    class EmptyHost {}

    it('renders without crashing and exposes no selection', () => {
      TestBed.configureTestingModule({
        imports: [EmptyHost],
        providers: baseProviders(),
      });
      const fixture = TestBed.createComponent(EmptyHost);
      expect(() => fixture.detectChanges()).not.toThrow();
      const host = fixture.nativeElement.querySelector(
        'solaris-segmented-control',
      ) as HTMLElement;
      expect(host).toBeTruthy();
      expect(host.querySelectorAll('solaris-segmented-item').length).toBe(0);
    });
  });

  describe('duplicate values', () => {
    @Component({
      standalone: true,
      selector: 'solaris-adv-duplicate-host',
      imports: [
        SolarisSegmentedControlComponent,
        SolarisSegmentedItemComponent,
      ],
      template: `
        <solaris-segmented-control>
          <solaris-segmented-item value="a">First A</solaris-segmented-item>
          <solaris-segmented-item value="a">Second A</solaris-segmented-item>
        </solaris-segmented-control>
      `,
    })
    class DuplicateHost {}

    it('resolves a duplicated value without crashing', () => {
      TestBed.configureTestingModule({
        imports: [DuplicateHost],
        providers: baseProviders(),
      });
      const fixture = TestBed.createComponent(DuplicateHost);
      fixture.detectChanges();

      expect(() => clickItem(fixture, 0)).not.toThrow();
      expect(
        (controlOf(fixture) as unknown as { value: () => unknown }).value(),
      ).toBe('a');
    });
  });

  describe('form reset', () => {
    @Component({
      standalone: true,
      selector: 'solaris-adv-reset-host',
      imports: [
        SolarisSegmentedControlComponent,
        SolarisSegmentedItemComponent,
        ReactiveFormsModule,
      ],
      template: `
        <solaris-segmented-control [formControl]="control">
          <solaris-segmented-item value="a">A</solaris-segmented-item>
          <solaris-segmented-item value="b">B</solaris-segmented-item>
        </solaris-segmented-control>
      `,
    })
    class ResetHost {
      readonly control = new FormControl('b');
    }

    it('returns to null after reset', () => {
      TestBed.configureTestingModule({
        imports: [ResetHost],
        providers: baseProviders(),
      });
      const fixture = TestBed.createComponent(ResetHost);
      fixture.detectChanges();
      const control = controlOf(fixture);
      expect((control as unknown as { value: () => unknown }).value()).toBe(
        'b',
      );

      fixture.componentInstance.control.reset();
      fixture.detectChanges();

      expect(
        (control as unknown as { value: () => unknown }).value(),
      ).toBeNull();
    });
  });

  describe('lifecycle with focused item', () => {
    @Component({
      standalone: true,
      selector: 'solaris-adv-focus-host',
      imports: [
        SolarisSegmentedControlComponent,
        SolarisSegmentedItemComponent,
      ],
      template: `
        <solaris-segmented-control>
          <solaris-segmented-item value="a">A</solaris-segmented-item>
          <solaris-segmented-item value="b">B</solaris-segmented-item>
        </solaris-segmented-control>
      `,
    })
    class FocusHost {}

    it('destroys cleanly with a focused item', () => {
      TestBed.configureTestingModule({
        imports: [FocusHost],
        providers: baseProviders(),
      });
      const fixture = TestBed.createComponent(FocusHost);
      fixture.detectChanges();
      const first = fixture.debugElement.query(By.css('solaris-segmented-item'))
        .nativeElement as HTMLElement;
      first.focus();
      fixture.detectChanges();

      expect(() => fixture.destroy()).not.toThrow();
    });
  });
});
