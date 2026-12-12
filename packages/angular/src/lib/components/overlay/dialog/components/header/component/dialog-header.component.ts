import {
  Component,
  input,
  inject,
  booleanAttribute,
  ChangeDetectionStrategy,
  ElementRef,
  DestroyRef,
  signal,
  computed,
  AfterViewInit,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

import type {
  SolarisDialogDensity,
  SolarisDialogVariant,
} from '../../root/model/dialog.types';
import { SOLARIS_DIALOG_REF } from '../../../token/dialog-data.token';
import type { SolarisDialogRef } from '../../../service/dialog-ref';
import { SolarisTranslateService } from '../../../../../../services/translation';
import { SolarisThemeService } from '../../../../../../services/theme';
import { SolarisIconComponent } from '../../../../../icon';
import { nextIdFor } from '../../../../../../core';

import { provideSolarisIconSet } from '../../../../../../services/icon/provider/provide-solaris-icon-set';
import { SOLARIS_DIALOG_HEADER_ICONS } from '@educarehq/solaris-ui/icons';

@Component({
  selector: 'solaris-dialog-header',
  standalone: true,
  providers: [provideSolarisIconSet(SOLARIS_DIALOG_HEADER_ICONS)],
  imports: [SolarisIconComponent],
  templateUrl: './dialog-header.component.html',
  styleUrls: ['./dialog-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'solaris-dialog-header',
    '[attr.data-variant]': 'variant()',
    '[attr.data-separator]': "separator() ? '' : null",
    '[attr.data-scrolled]': "effectiveScrolled() ? '' : null",
    '[attr.data-density]': 'effectiveDensity()',
    '[attr.data-flat]': "flat() ? '' : null",
  },
})
export class SolarisDialogHeaderComponent implements AfterViewInit {
  private readonly dialogRef = inject(SOLARIS_DIALOG_REF, {
    optional: true,
  }) as SolarisDialogRef | null;
  private readonly hostElement =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly translateService = inject(SolarisTranslateService, {
    optional: true,
  });
  private readonly themeService = inject(SolarisThemeService, {
    optional: true,
  });

  readonly icon = input<string>();
  readonly title = input<string>();
  readonly titleKey = input<string>();
  readonly description = input<string>();
  readonly descriptionKey = input<string>();
  readonly iconDecorative = input<boolean>(false);
  readonly variant = input<SolarisDialogVariant>('neutral');
  readonly separator = input<boolean, unknown>(true, {
    transform: booleanAttribute,
  });
  readonly closeable = input<boolean, unknown>(false, {
    transform: booleanAttribute,
  });
  readonly closeLabel = input<string>('Close');
  readonly closeLabelKey = input<string>();
  readonly scrolled = input<boolean>();
  readonly density = input<SolarisDialogDensity>();
  readonly flat = input<boolean, unknown>(false, {
    transform: booleanAttribute,
  });

  protected readonly effectiveDensity = computed(
    () => this.density() ?? this.themeService?.density ?? 'normal',
  );

  protected readonly resolvedTitle = computed(() => {
    const titleKey = this.titleKey();
    if (titleKey) {
      return this.translateService?.translate(titleKey) ?? this.title();
    }
    return this.title();
  });
  protected readonly resolvedDescription = computed(() => {
    const descriptionKey = this.descriptionKey();
    if (descriptionKey) {
      return (
        this.translateService?.translate(descriptionKey) ?? this.description()
      );
    }
    return this.description();
  });
  protected readonly resolvedCloseLabel = computed(() => {
    const closeLabelKey = this.closeLabelKey();
    const closeLabel = this.closeLabel() ?? 'Close';
    if (closeLabelKey) {
      return this.translateService?.translate(closeLabelKey) ?? closeLabel;
    }
    return closeLabel;
  });

  protected readonly internalScrolled = signal(false);
  protected readonly effectiveScrolled = computed(
    () => this.scrolled() ?? this.internalScrolled(),
  );

  private readonly idPrefix =
    this.dialogRef?.id ?? nextIdFor('solaris-dialog-header');

  protected readonly titleId = `${this.idPrefix}-title`;
  protected readonly descriptionId = `${this.idPrefix}-description`;

  protected readonly hasTitle = () => !!this.resolvedTitle();
  protected readonly hasDescription = () => !!this.resolvedDescription();
  protected readonly hasIcon = () => !!this.icon();
  protected readonly showClose = () => this.closeable();

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.observeScrollParent();
  }

  protected closeDialog(): void {
    this.dialogRef?.close();
  }

  private observeScrollParent(): void {
    const scrollParent = findScrollParent(this.hostElement);
    if (!scrollParent) {
      return;
    }
    const update = (): void => {
      this.internalScrolled.set(scrollParent.scrollTop > 0);
    };
    update();
    scrollParent.addEventListener('scroll', update, { passive: true });
    this.destroyRef.onDestroy(() => {
      scrollParent.removeEventListener('scroll', update);
    });
  }
}

function findScrollParent(element: HTMLElement): HTMLElement | null {
  let parent = element.parentElement;
  while (parent) {
    const overflowY = getComputedStyle(parent).overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
}
