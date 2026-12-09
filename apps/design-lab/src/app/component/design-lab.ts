import { NgStyle, NgTemplateOutlet } from '@angular/common';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {
  SolarisButtonDirective,
  SolarisCheckboxComponent,
  SolarisOptionComponent,
  SolarisSelectComponent,
  SolarisTextareaDirective,
  SolarisTranslateService,
} from '@solaris-ui/angular';
import {
  candidateStyles,
  createExperimentalTokens,
  exportExperiment,
  measureContrast,
  resolveDarkAppearance,
  resolveToken,
  tokenCssValue,
  updateConfiguration,
} from '../functions/foundations';
import { FOUNDATION_NAVIGATION, LAB_OPTIONS } from '../model/lab.model';
import { EXPERIMENTAL_PRIMITIVES } from '../model/primitive.tokens';
import { LabBrowserService } from '../service/lab-browser.service';
import { FoundationSpecimen } from '../specimen/component/foundation-specimen';
import {
  appearanceTheme,
  isLabAppearance,
  isLabLocale,
  resetCandidateConfiguration,
} from '../functions/preferences';
import {
  CONTRAST_TRANSLATIONS,
  INSPECTOR_GROUPS,
  LAB_LOCALES,
  NAVIGATION_TRANSLATIONS,
  type LabLocale,
} from '../model/preferences.model';

@Component({
  selector: 'app-design-lab',
  imports: [
    NgStyle,
    NgTemplateOutlet,
    CdkTrapFocus,
    FoundationSpecimen,
    SolarisButtonDirective,
    SolarisCheckboxComponent,
    SolarisOptionComponent,
    SolarisSelectComponent,
    SolarisTextareaDirective,
  ],
  templateUrl: './design-lab.html',
  styleUrls: ['./design-lab.scss', './design-lab-export.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DesignLab {
  private readonly browser = inject(LabBrowserService);
  private readonly translate = inject(SolarisTranslateService);
  private readonly initial = this.browser.initialPreferences;
  protected readonly mobileLayout = this.browser.mobileLayout;
  protected readonly options = LAB_OPTIONS;
  protected readonly navigation = FOUNDATION_NAVIGATION;
  protected readonly locales = LAB_LOCALES;
  protected readonly inspectorGroups = INSPECTOR_GROUPS;
  protected readonly configuration = signal(this.initial.configuration);
  protected readonly shellAppearance = signal(this.initial.shellAppearance);
  protected readonly shellHighContrast = signal(this.initial.shellHighContrast);
  protected readonly localOverride = signal(this.initial.localOverride);
  protected readonly exportOpen = signal(false);
  protected readonly controlsOpen = signal(false);
  protected readonly feedbackKey = signal('');
  protected readonly feedback = computed(() =>
    this.feedbackKey() ? this.t(this.feedbackKey()) : '',
  );
  protected readonly locale = computed<LabLocale>(() => {
    const locale = this.translate.locale();
    return isLabLocale(locale) ? locale : 'en-US';
  });
  protected readonly shellTheme = computed(() =>
    appearanceTheme(
      this.shellAppearance(),
      this.shellHighContrast(),
      this.browser.systemDark(),
    ),
  );
  protected readonly shellDark = computed(
    () =>
      this.shellTheme() === 'dark' ||
      this.shellTheme() === 'high-contrast-dark',
  );
  protected readonly controlDensity = computed(() =>
    this.browser.touchLayout() ? 'comfortable' : 'compact',
  );
  private readonly numberFormatter = computed(
    () =>
      new Intl.NumberFormat(this.locale(), {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
  );
  protected readonly dark = computed(() =>
    resolveDarkAppearance(this.configuration(), this.browser.systemDark()),
  );
  protected readonly tokens = computed(() =>
    createExperimentalTokens(this.configuration(), this.dark()),
  );
  protected readonly styles = computed(() => candidateStyles(this.tokens()));
  protected readonly currentTheme = computed(() =>
    appearanceTheme(
      this.configuration().appearance,
      this.configuration().highContrast,
      this.browser.systemDark(),
    ),
  );
  protected readonly contrasts = computed(() =>
    measureContrast(this.tokens(), this.configuration().highContrast),
  );
  protected readonly exported = computed(() =>
    exportExperiment(
      this.configuration(),
      this.tokens(),
      this.dark(),
      this.localOverride(),
    ),
  );
  protected readonly neutralSwatches = Object.entries(EXPERIMENTAL_PRIMITIVES)
    .filter(
      ([, token]) =>
        token.$type === 'color' &&
        token.$value.components[0] === token.$value.components[1] &&
        token.$value.components[1] === token.$value.components[2],
    )
    .map(([name, token]) => ({ name, color: tokenCssValue(token) }));
  protected readonly spacing = [4, 8, 12, 16, 24, 32];
  protected readonly radii = [0, 4, 8];
  protected readonly contextualColors = [
    { token: 'success', label: 'success' },
    { token: 'warning', label: 'warning' },
    { token: 'danger', label: 'danger' },
    { token: 'accent', label: 'accentLabel' },
  ];

  constructor() {
    this.translate.setLocale(this.initial.locale);
    this.browser.applyLabContext(
      this.shellTheme(),
      this.initial.locale,
      `${this.t('brandLabel')} — ${this.t('foundations')}`,
    );
    effect(() => {
      const locale = this.locale();
      this.browser.applyLabContext(
        this.shellTheme(),
        locale,
        `${this.t('brandLabel')} — ${this.t('foundations')}`,
      );
      this.browser.persistPreferences({
        version: 1,
        locale,
        shellAppearance: this.shellAppearance(),
        shellHighContrast: this.shellHighContrast(),
        configuration: this.configuration(),
        localOverride: this.localOverride(),
      });
    });
  }

  protected t(key: string): string {
    return this.translate.translate(`design-lab.${key}`);
  }

  protected navigationLabel(id: string): string {
    return this.t(NAVIGATION_TRANSLATIONS[id]);
  }

  protected contrastLabel(label: string): string {
    return this.t(CONTRAST_TRANSLATIONS[label]);
  }

  protected optionLabel(value: string): string {
    return this.t(`option.${value}`);
  }

  protected formatRatio(ratio: number): string {
    return this.numberFormatter().format(ratio);
  }

  protected setLocale(value: unknown): void {
    if (isLabLocale(value)) this.translate.setLocale(value);
  }

  protected setShellAppearance(value: unknown): void {
    if (isLabAppearance(value)) this.shellAppearance.set(value);
  }

  protected change(key: keyof typeof LAB_OPTIONS, value: unknown): void {
    if (typeof value !== 'string') return;
    this.configuration.update((configuration) =>
      updateConfiguration(configuration, key, value),
    );
    this.feedbackKey.set('');
  }

  protected setHighContrast(enabled: boolean): void {
    this.configuration.update((configuration) => ({
      ...configuration,
      highContrast: enabled,
    }));
  }

  protected reset(): void {
    this.configuration.update(resetCandidateConfiguration);
    this.localOverride.set(true);
    this.feedbackKey.set('resetDone');
  }

  protected colorValue(name: string): string {
    return resolveToken(this.tokens(), `semantic.${name}`);
  }

  protected async copyConfiguration(): Promise<void> {
    this.feedbackKey.set(
      (await this.browser.copyText(this.exported())) ? 'copied' : 'copyFailed',
    );
  }
}
