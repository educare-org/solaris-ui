import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  OnDestroy,
  OnInit,
  output,
  PLATFORM_ID,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  type ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';

import { SolarisFormControl } from '../../form-field/model/form-control.contract';
import { resolveElementId } from '../../../../core';
import { SolarisVisuallyHiddenDirective } from '../../../../services/accessibility';
import {
  SolarisFormFieldComponent,
  SolarisFormPrefixDirective,
  SolarisFormSuffixActionDirective,
  SolarisFormSuffixDirective,
} from '../../form-field';
import { SolarisInputDirective } from '../../input';
import { SolarisIconComponent } from '../../../icon';
import type { SolarisTranslateParams } from '../../../../services/translation';
import { SolarisTranslateService } from '../../../../services/translation';
import { SolarisThemeService } from '../../../../services/theme';
import type { SolarisIconName } from '../../../../services/icon';
import {
  SolarisPopoverDirective,
  SolarisPopoverTriggerDirective,
} from '../../../interaction/popover';
import { SolarisPhoneCountryListComponent } from './country-list.component';
import { SolarisSafeHtmlPipe } from './solaris-safe-html.pipe';
import {
  SOLARIS_PHONE_COUNTRY_LIST,
  SOLARIS_PHONE_INITIAL_COUNTRY_LOOKUP,
} from '../model/phone-field.tokens';
import {
  detectCountry,
  formatAsYouType,
  formatE164,
  getExampleNumberFor,
  getMaxNationalNumberLength,
  toValidE164,
} from '../model/phone-format';
import {
  adjustRawForTrailingFormatDeletion,
  formatE164ForDisplay,
  formatInternationalDisplay,
  getPhoneLengthReason,
  mapCaretToFormatted,
  parseEditablePhoneInput,
} from '../functions/phone-field-input';
import {
  buildCountryAnnouncementParams,
  formatCountryAnnouncementFallback,
  isPhoneValueValid,
  resolveInitialCountry,
} from '../functions/phone-field-country';

import type {
  SolarisPhoneFieldAppearance,
  SolarisPhoneFieldDensity,
  SolarisPhoneFieldRadius,
  SolarisPhoneFieldSize,
} from '../model/phone-field.types';
import type {
  SolarisCountry,
  SolarisCountryCode,
  SolarisPhoneInitialCountryResolver,
} from '../model/country.types';

import { provideSolarisIconSet } from '../../../../services/icon/provider/provide-solaris-icon-set';
import { SOLARIS_PHONE_FIELD_ICONS } from '@educarehq/solaris-ui/icons';

@Component({
  selector: 'solaris-phone-field',
  standalone: true,
  imports: [
    FormsModule,
    SolarisFormFieldComponent,
    SolarisFormPrefixDirective,
    SolarisFormSuffixDirective,
    SolarisInputDirective,
    SolarisIconComponent,
    SolarisPopoverDirective,
    SolarisPopoverTriggerDirective,
    SolarisPhoneCountryListComponent,
    SolarisSafeHtmlPipe,
    SolarisVisuallyHiddenDirective,
  ],
  providers: [
    ...provideSolarisIconSet(SOLARIS_PHONE_FIELD_ICONS),
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SolarisPhoneFieldComponent),
      multi: true,
    },
    {
      provide: SolarisFormControl,
      useExisting: forwardRef(() => SolarisPhoneFieldComponent),
    },
  ],
  templateUrl: './phone-field.component.html',
  styleUrls: ['./phone-field.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'solaris-phone-field',
    '[attr.data-size]': 'size()',
    '[attr.data-open]': 'panelOpen() ? "" : null',
    '[attr.data-density]': 'effectiveDensity()',
  },
})
export class SolarisPhoneFieldComponent
  extends SolarisFormControl
  implements ControlValueAccessor, OnInit, AfterViewInit, OnDestroy
{
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly translateService = inject(SolarisTranslateService);
  private readonly countryListFactory = inject(SOLARIS_PHONE_COUNTRY_LIST);
  private readonly initialCountryToken = inject(
    SOLARIS_PHONE_INITIAL_COUNTRY_LOOKUP,
    { optional: true },
  );
  private readonly platformId = inject(PLATFORM_ID);
  protected readonly themeService = inject(SolarisThemeService);

  protected readonly inputElementRef =
    viewChild<ElementRef<HTMLInputElement>>('inputElement');
  protected readonly popoverTrigger = viewChild(SolarisPopoverTriggerDirective);
  protected readonly projectedSuffix = contentChild(SolarisFormSuffixDirective);
  protected readonly projectedSuffixAction = contentChild(
    SolarisFormSuffixActionDirective,
    { descendants: true },
  );

  readonly fieldId = input<string>(undefined, { alias: 'id' });
  readonly name = input<string>();
  readonly hintKey = input<string>();
  readonly hint = input<string>('');
  readonly labelKey = input<string>();
  readonly errorKey = input<string>();
  readonly value = input<string>('');
  readonly label = input<string>('');
  readonly error = input<string>('');
  readonly placeholder = input<string>();
  readonly invalidError = input<string>();
  readonly requiredError = input<string>();
  readonly tooShortError = input<string>();
  readonly tooLongError = input<string>();
  readonly placeholderKey = input<string>();
  readonly invalidErrorKey = input<string>();
  readonly requiredErrorKey = input<string>();
  readonly tooShortErrorKey = input<string>();
  readonly tooLongErrorKey = input<string>();
  readonly requiredInput = input<boolean>(false, { alias: 'required' });
  readonly optional = input<boolean>(false);
  readonly disabledInput = input<boolean>(false, { alias: 'disabled' });
  readonly readonlyInput = input<boolean>(false, { alias: 'readonly' });
  readonly autocomplete = input<string>('tel');
  readonly invalidInput = input<boolean | undefined>(undefined, {
    alias: 'invalid',
  });
  readonly density = input<SolarisPhoneFieldDensity>();
  readonly size = input<SolarisPhoneFieldSize>('md');
  readonly radius = input<SolarisPhoneFieldRadius>('md');
  readonly appearance = input<SolarisPhoneFieldAppearance>('outline');
  readonly maxLength = input<number | undefined>();
  readonly suffix = input<SolarisIconName>();
  readonly loading = input<boolean>(false);
  readonly clearable = input<boolean>(false);
  readonly clearLabel = input<string>();
  readonly clearLabelKey = input<string>();

  readonly defaultCountry = input<SolarisCountryCode>();
  readonly country = input<SolarisCountryCode | undefined>();
  readonly initialCountryLookup = input<
    SolarisPhoneInitialCountryResolver | undefined
  >(undefined);
  readonly searchable = input<boolean>(true);
  readonly allowAnyCountry = input<boolean>(true);
  readonly countryList = input<SolarisCountryCode[] | undefined>();
  readonly excludeCountries = input<SolarisCountryCode[] | undefined>();
  readonly preferredCountries = input<SolarisCountryCode[] | undefined>();
  readonly emptyText = input<string>();
  readonly emptyTextKey = input<string>();
  readonly noResultsText = input<string>();
  readonly noResultsTextKey = input<string>();
  readonly searchPlaceholder = input<string>();
  readonly searchPlaceholderKey = input<string>();
  readonly countryButtonLabel = input<string>();
  readonly countryButtonLabelKey = input<string>();
  readonly panelMaxWidth = input<string | number>();
  readonly panelMaxHeight = input<string | number>();

  readonly valueChange = output<string>();
  readonly countryChange = output<SolarisCountryCode>();
  readonly cleared = output<void>();

  protected readonly internalValue = signal<string>('');
  protected readonly displayValue = signal<string>('');
  protected readonly internalDisabled = signal(false);
  protected readonly internalFocused = signal(false);
  protected readonly touched = signal(false);
  protected readonly dirty = signal(false);
  protected readonly selectedCountry = signal<SolarisCountryCode | undefined>(
    undefined,
  );
  protected readonly panelOpen = signal(false);

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: string) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};
  private readonly popoverSubscriptions: (() => void)[] = [];

  protected readonly allCountries = computed(() => {
    return this.countryListFactory(this.translateService?.locale() ?? 'en-US');
  });

  protected readonly countries = computed(() => {
    const list = this.allCountries();
    const restrict = this.countryList();
    const excluded = new Set(this.excludeCountries() ?? []);
    return list.filter(
      (country) =>
        (!restrict ||
          restrict.length === 0 ||
          restrict.includes(country.code)) &&
        !excluded.has(country.code),
    );
  });

  protected readonly preferredCountryCodes = computed(() => {
    const available = new Set(this.countries().map((country) => country.code));
    return (this.preferredCountries() ?? []).filter((code) =>
      available.has(code),
    );
  });

  protected readonly effectiveCountry = computed<SolarisCountryCode>(() => {
    const explicit = this.country();
    if (explicit) return explicit;
    const selected = this.selectedCountry();
    if (selected && this.countryAllowed(selected)) return selected;
    const fromValue = this.internalValue()
      ? detectCountry(this.internalValue())
      : undefined;
    if (fromValue && this.countryAllowed(fromValue)) return fromValue;
    const def = this.defaultCountry();
    if (def && this.countryAllowed(def)) return def;
    const first = this.countries()[0];
    return first?.code ?? 'US';
  });

  protected readonly selectedCountryObject = computed<
    SolarisCountry | undefined
  >(() => {
    const code = this.effectiveCountry();
    return (
      this.countries().find((country) => country.code === code) ??
      this.countries()[0]
    );
  });

  protected readonly selectedFlag = computed(
    () => this.selectedCountryObject()?.flag ?? '',
  );

  protected readonly hasPrefix = computed(() => true);

  protected readonly hasSuffix = computed(() => {
    return !!this.projectedSuffix() || !!this.suffix() || this.canClear();
  });
  protected readonly effectiveSuffix = computed(() => {
    const icon = this.suffix();
    return icon && !this.projectedSuffix() ? icon : undefined;
  });
  protected readonly canClear = computed(() => {
    return (
      this.clearable() &&
      (this.internalValue().length > 0 || this.displayValue().length > 0) &&
      !this.isEffectivelyDisabled() &&
      !this.isEffectivelyReadonly()
    );
  });
  protected readonly clearAriaLabel = computed(() => {
    const key = this.clearLabelKey();
    if (key) {
      return this.translateService.translate(key);
    }
    const text = this.clearLabel();
    if (text) {
      return text;
    }
    return this.translateWithDefault(
      'solaris.phone-field.clear',
      'Clear phone number',
    );
  });

  protected readonly isEffectivelyDisabled = computed(() => {
    return this.disabledInput() || this.internalDisabled();
  });

  protected readonly effectiveDensity = computed<SolarisPhoneFieldDensity>(
    () => {
      return this.density() ?? this.themeService.density;
    },
  );

  protected readonly elementId = computed(() => {
    return resolveElementId(this.elementRef, 'solaris-phone-field');
  });

  protected readonly _describedByIds = signal<string[]>([]);

  protected readonly ariaDescribedBy = computed(() => {
    const ids = this._describedByIds();
    return ids.length > 0 ? ids.join(' ') : null;
  });

  get id(): string {
    return this.fieldId() ?? this.elementId();
  }

  get focused(): boolean {
    return this.internalFocused();
  }

  get disabled(): boolean {
    return this.isEffectivelyDisabled();
  }

  get readonly(): boolean {
    return this.isEffectivelyReadonly();
  }

  get invalid(): boolean {
    return this.isFieldInvalid();
  }

  get required(): boolean {
    return this.requiredInput();
  }

  get describedByIds(): string[] {
    return this._describedByIds();
  }

  setDescribedByIds(ids: string[]): void {
    this._describedByIds.set([...ids]);
  }

  focus(): void {
    const input = this.inputElementRef();
    if (input) {
      // SECURITY_EXCEPTION: programmatic focus requires the native method; no declarative alternative exists.
      input.nativeElement.focus();
    } else {
      // SECURITY_EXCEPTION: fallback focus on the host requires the native method.
      this.elementRef.nativeElement.focus();
    }
  }

  isValid(): boolean {
    if (this.invalidInput() === true) {
      return false;
    }
    return isPhoneValueValid(
      this.displayValue(),
      this.internalValue(),
      this.requiredInput(),
    );
  }

  getCountryData(): SolarisCountry | undefined {
    const selected = this.selectedCountryObject();
    return selected ? { ...selected } : undefined;
  }

  protected readonly isEffectivelyReadonly = computed(() => {
    return this.readonlyInput();
  });

  protected readonly canOpen = computed(() => {
    return (
      this.allowAnyCountry() &&
      !this.isEffectivelyDisabled() &&
      !this.isEffectivelyReadonly()
    );
  });

  protected readonly popoverAppearance = computed(() => {
    const appearance = this.appearance();
    if (appearance === 'outline') return 'outline';
    return 'surface';
  });

  protected readonly effectiveMaxLength = computed(() => {
    const explicit = this.maxLength();
    if (explicit !== undefined) {
      return explicit;
    }
    return getMaxNationalNumberLength(this.effectiveCountry());
  });

  protected readonly inputMaxLength = computed(() => {
    const max = this.effectiveMaxLength();
    if (!max || max <= 0) {
      return null;
    }
    const country = this.effectiveCountry();
    const national = formatAsYouType('9'.repeat(max), country);
    const callingCode = this.selectedCountryObject()?.callingCode ?? '';
    const display = callingCode
      ? formatInternationalDisplay(callingCode, national)
      : national;
    return Math.max(display.length, max);
  });

  protected readonly placeholderText = computed(() => {
    const key = this.placeholderKey();
    if (key) {
      return this.translateService.translate(key);
    }
    if (this.placeholder() != null) {
      return this.placeholder() as string;
    }
    const example = getExampleNumberFor(this.effectiveCountry());
    if (!example) return '';
    const callingCode = this.selectedCountryObject()?.callingCode ?? '';
    return callingCode ? `+${callingCode} ${example}` : example;
  });

  protected readonly searchPlaceholderText = computed(() => {
    const key = this.searchPlaceholderKey();
    if (key) {
      return this.translateService.translate(key);
    }
    if (this.searchPlaceholder()) {
      return this.searchPlaceholder() as string;
    }
    return this.translateWithDefault(
      'solaris.phone-field.search.placeholder',
      'Search country or code',
    );
  });

  protected readonly emptyTextValue = computed(() => {
    const key = this.emptyTextKey();
    if (key) {
      return this.translateService.translate(key);
    }
    if (this.emptyText()) {
      return this.emptyText() as string;
    }
    return this.translateWithDefault(
      'solaris.phone-field.empty',
      'No countries available',
    );
  });

  protected readonly noResultsTextValue = computed(() => {
    const key = this.noResultsTextKey();
    if (key) {
      return this.translateService.translate(key);
    }
    if (this.noResultsText()) {
      return this.noResultsText() as string;
    }
    return this.translateWithDefault(
      'solaris.phone-field.noResults',
      'No results found',
    );
  });

  protected readonly countryButtonLabelText = computed(() => {
    const key = this.countryButtonLabelKey();
    if (key) {
      return this.translateService.translate(key);
    }
    if (this.countryButtonLabel()) {
      return this.countryButtonLabel() as string;
    }
    return this.translateWithDefault(
      'solaris.phone-field.country',
      'Select country code',
    );
  });

  protected readonly countryAnnouncement = computed(() => {
    const selected = this.selectedCountryObject();
    if (!selected) {
      return '';
    }
    const params = buildCountryAnnouncementParams(selected);
    const translated = this.translateService?.translate(
      'solaris.phone-field.countryAnnounced',
      params,
    );
    if (translated && translated !== 'solaris.phone-field.countryAnnounced') {
      return translated;
    }
    return formatCountryAnnouncementFallback(
      selected.name,
      selected.callingCode,
    );
  });

  protected readonly computedError = computed(() => {
    const manualError = this.error() || this.translateKey(this.errorKey());
    if (manualError) return manualError;

    const isTouchedOrDirty = this.touched() || this.dirty();
    if (!isTouchedOrDirty || this.internalFocused()) return '';

    if (!this.displayValue() || this.displayValue().trim().length === 0) {
      if (this.requiredInput()) {
        return this.buildError(
          this.requiredError(),
          this.requiredErrorKey(),
          'solaris.phone-field.required',
          'Phone number is required.',
        );
      }
      return '';
    }

    if (!this.internalValue()) {
      const reason = getPhoneLengthReason(
        this.displayValue(),
        this.effectiveCountry(),
      );
      if (reason === 'TOO_SHORT') {
        return this.buildError(
          this.tooShortError(),
          this.tooShortErrorKey(),
          'solaris.phone-field.tooShort',
          'Phone number is too short.',
        );
      }
      if (reason === 'TOO_LONG') {
        return this.buildError(
          this.tooLongError(),
          this.tooLongErrorKey(),
          'solaris.phone-field.tooLong',
          'Phone number is too long.',
        );
      }
      return this.buildError(
        this.invalidError(),
        this.invalidErrorKey(),
        'solaris.phone-field.invalid',
        'Enter a valid phone number.',
      );
    }

    return '';
  });

  protected readonly isFieldInvalid = computed(() => {
    const manual = this.invalidInput();
    if (manual !== undefined) {
      return manual;
    }
    if (this.internalFocused()) {
      return false;
    }
    const isTouchedOrDirty = this.touched() || this.dirty();
    if (!isTouchedOrDirty) {
      return false;
    }
    return !!this.computedError();
  });

  constructor() {
    super();
    effect(() => {
      const value = this.value();
      if (value !== this.lastAppliedValue) {
        this.lastAppliedValue = value;
        this.internalValue.set(value);
        this.applyDisplayFromValue(value);
      }
    });
  }

  private lastAppliedValue = '';

  ngOnInit(): void {
    void this.resolveInitialCountryFromLookup();
  }

  ngAfterViewInit(): void {
    const trigger = this.popoverTrigger();
    if (trigger) {
      const openedSub = trigger.solarisPopoverOpened.subscribe(() => {
        this.panelOpen.set(true);
      });
      const closedSub = trigger.solarisPopoverClosed.subscribe(() => {
        this.panelOpen.set(false);
        this.markAsTouched();
      });
      this.popoverSubscriptions.push(
        () => openedSub.unsubscribe(),
        () => closedSub.unsubscribe(),
      );
    }
  }

  ngOnDestroy(): void {
    this.popoverSubscriptions.forEach((fn) => fn());
  }

  writeValue(value: string | null | undefined = ''): void {
    const safe = value ?? '';
    this.internalValue.set(safe);
    this.applyDisplayFromValue(safe);
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.internalDisabled.set(isDisabled);
  }

  protected onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const raw = target.value;
    const rawCaret = target.selectionStart ?? raw.length;

    if (!this.dirty()) {
      this.dirty.set(true);
    }
    this.dismissCountryPanel();

    const current = this.effectiveCountry();
    const effectiveRaw = adjustRawForTrailingFormatDeletion(
      raw,
      this.displayValue(),
    );
    const parsed = parseEditablePhoneInput(
      effectiveRaw,
      current,
      this.countries(),
      this.maxLength(),
    );

    if (parsed.country !== current && !this.country()) {
      if (this.countryAllowed(parsed.country)) {
        this.selectedCountry.set(parsed.country);
        this.countryChange.emit(parsed.country);
      }
    }

    this.displayValue.set(parsed.display);
    if (target.value !== parsed.display) {
      target.value = parsed.display;
      try {
        const trimmed = raw.trim();
        const isInternational =
          trimmed.startsWith('+') || trimmed.startsWith('00');
        let autoPrefixDigits = 0;
        if (!isInternational) {
          const callingCode =
            this.countries().find((item) => item.code === parsed.country)
              ?.callingCode ?? '';
          autoPrefixDigits = callingCode.length;
        }
        const caret = mapCaretToFormatted(
          effectiveRaw,
          Math.min(rawCaret, effectiveRaw.length),
          parsed.display,
          autoPrefixDigits,
        );
        target.setSelectionRange(caret, caret);
      } catch {
        // Caret restore is best-effort; a failed sync must not break typing.
      }
    }

    if (parsed.e164) {
      this.internalValue.set(parsed.e164);
      this.onChange(parsed.e164);
      this.valueChange.emit(parsed.e164);
    } else {
      this.internalValue.set('');
      this.onChange('');
      this.valueChange.emit('');
    }
  }

  protected onInputFocus(): void {
    this.internalFocused.set(true);
    this.dismissCountryPanel();
  }

  protected onInputBlur(): void {
    this.internalFocused.set(false);
    this.markAsTouched();
  }

  protected clearValue(): void {
    this.internalValue.set('');
    this.displayValue.set('');
    this.dirty.set(true);
    const input = this.inputElementRef()?.nativeElement;
    if (input && input.value !== '') {
      input.value = '';
    }
    this.onChange('');
    this.valueChange.emit('');
    this.cleared.emit();
    this.markAsTouched();
    this.dismissCountryPanel();
    this.focus();
  }

  protected onCountryToggle(event: Event): void {
    event.stopPropagation();
    if (this.canOpen()) {
      this.popoverTrigger()?.toggle();
    }
  }

  protected closeCountryPanel(): void {
    this.popoverTrigger()?.close();
  }

  protected dismissCountryPanel(): void {
    this.popoverTrigger()?.close({ restoreFocus: false });
  }

  protected onInputClick(event: Event): void {
    event.stopPropagation();
  }

  protected selectCountry(country: SolarisCountry): void {
    const previousCountry = this.effectiveCountry();
    const previousCallingCode =
      this.countries().find((item) => item.code === previousCountry)
        ?.callingCode ?? '';
    this.selectedCountry.set(country.code);
    this.countryChange.emit(country.code);

    const national = this.stripPreviousCallingCode(
      this.displayValue().replace(/\D+/g, ''),
      previousCallingCode,
      country,
    );
    if (national) {
      this.applyCountrySelection(country, national);
    } else {
      this.clearCountrySelectionDisplay();
    }

    this.popoverTrigger()?.close();
  }

  private stripPreviousCallingCode(
    national: string,
    previousCallingCode: string,
    country: SolarisCountry,
  ): string {
    if (
      previousCallingCode &&
      national.startsWith(previousCallingCode) &&
      previousCallingCode !== country.callingCode
    ) {
      return national.slice(previousCallingCode.length);
    }
    if (national.startsWith(country.callingCode)) {
      return national.slice(country.callingCode.length);
    }
    return national;
  }

  private applyCountrySelection(
    country: SolarisCountry,
    national: string,
  ): void {
    const trimmed = national.slice(0, this.effectiveMaxLength());
    const formatted = formatAsYouType(trimmed, country.code);
    const display = formatInternationalDisplay(country.callingCode, formatted);
    this.displayValue.set(display);
    const input = this.inputElementRef()?.nativeElement;
    if (input && input.value !== display) {
      input.value = display;
      try {
        input.setSelectionRange(display.length, display.length);
      } catch {
        // Caret placement is best-effort after a country switch.
      }
    }
    const e164 = toValidE164(display, country.code);
    if (e164) {
      this.internalValue.set(e164);
      this.onChange(e164);
      this.valueChange.emit(e164);
    }
  }

  private clearCountrySelectionDisplay(): void {
    this.displayValue.set('');
    const input = this.inputElementRef()?.nativeElement;
    if (input && input.value !== '') {
      input.value = '';
    }
  }

  private applyDisplayFromValue(e164: string): void {
    if (!e164) {
      this.displayValue.set('');
      return;
    }
    const { country, display } = formatE164ForDisplay(e164);
    if (country && !this.country() && this.countryAllowed(country)) {
      this.selectedCountry.set(country);
    }
    this.displayValue.set(display || formatE164(e164));
  }

  private countryAllowed(code: SolarisCountryCode): boolean {
    return this.countries().some((country) => country.code === code);
  }

  private async resolveInitialCountryFromLookup(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    if (this.country()) {
      return;
    }
    const currentValue = this.internalValue() || this.value();
    if (currentValue && detectCountry(currentValue)) {
      return;
    }
    const resolver =
      this.initialCountryLookup() ?? this.initialCountryToken ?? undefined;
    if (!resolver) {
      return;
    }
    let lookupCountry: SolarisCountryCode | undefined;
    try {
      lookupCountry = (await resolver()) ?? undefined;
    } catch {
      return;
    }
    if (!lookupCountry || this.country()) {
      return;
    }
    const latestValue = this.internalValue() || this.value();
    if (latestValue && detectCountry(latestValue)) {
      return;
    }
    const resolved = resolveInitialCountry({
      lookupCountry,
      defaultCountry: this.defaultCountry(),
      allowedCodes: this.countries().map((country) => country.code),
      firstCountry: this.countries()[0]?.code,
    });
    if (resolved && this.countryAllowed(resolved)) {
      this.selectedCountry.set(resolved);
    }
  }

  private markAsTouched(): void {
    if (!this.touched()) {
      this.touched.set(true);
      this.onTouched();
    }
  }

  private translateWithDefault(
    key: string,
    defaultText: string,
    params?: SolarisTranslateParams,
  ): string {
    const translated = this.translateService?.translate(key, params);
    if (translated === undefined || translated === null) return defaultText;
    return translated !== key ? translated : defaultText;
  }

  private translateKey(key: string | undefined): string | undefined {
    if (key) {
      const translated = this.translateService?.translate(key);
      if (translated === undefined || translated === null) return undefined;
      return translated !== key ? translated : undefined;
    }
    return undefined;
  }

  private buildError(
    direct: string | undefined,
    key: string | undefined,
    fallbackKey: string,
    fallbackDefault: string,
  ): string {
    return (
      direct ??
      this.translateKey(key) ??
      this.translateWithDefault(fallbackKey, fallbackDefault)
    );
  }
}
