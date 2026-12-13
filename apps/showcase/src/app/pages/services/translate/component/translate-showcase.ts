import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';

import {
  SolarisButtonDirective,
  SolarisCodeBlockComponent,
  SolarisPreviewCodeComponent,
  SolarisTranslatePipe,
  SolarisTranslateService,
} from '@solaris-ui/angular';

import { ShowcaseDocsPageFooter } from '../../../../shell/docs-page-footer/docs-page-footer';
import { ShowcaseDocsPageHeader } from '../../../../shell/docs-page-header/docs-page-header';
import { ShowcaseDocsPageLayout } from '../../../../shell/docs-page-layout/docs-page-layout';
import { ShowcaseDocsSection } from '../../../../shell/docs-section/docs-section';

import { createShowcasePageActions } from '../../../shared/showcase-page-utils';
import { ensureShowcaseLocalePack } from '../../../../translations/showcase-locale';
import {
  TRANSLATE_SHOWCASE_BREADCRUMBS,
  TRANSLATE_SHOWCASE_FALLBACK_CODE,
  TRANSLATE_SHOWCASE_IMPORT_CODE,
  TRANSLATE_SHOWCASE_INSTALL_COMMANDS,
  TRANSLATE_SHOWCASE_INTERPOLATION_CODE,
  TRANSLATE_SHOWCASE_NEXT,
  TRANSLATE_SHOWCASE_PREV,
  TRANSLATE_SHOWCASE_RUNTIME_CODE,
  TRANSLATE_SHOWCASE_SETUP_CODE,
  TRANSLATE_SHOWCASE_SLUG,
  TRANSLATE_SHOWCASE_TEMPLATE_CODE,
  TRANSLATE_SHOWCASE_TOC_ITEMS,
  TRANSLATE_TRANSLATION_PREFIX,
} from '../model/translate-showcase.data';

const FALLBACK_ONLY_KEY = 'translate.demo.onlyEn';
const CUSTOM_KEY = 'translate.demo.custom';

const CUSTOM_TEXTS: Record<string, string> = {
  'pt-BR': 'Chave registrada em runtime para o locale atual.',
  'en-US': 'Key registered at runtime for the current locale.',
  'es-419': 'Clave registrada en runtime para el idioma actual.',
};

@Component({
  standalone: true,
  imports: [
    SolarisButtonDirective,
    SolarisCodeBlockComponent,
    SolarisPreviewCodeComponent,
    SolarisTranslatePipe,
    ShowcaseDocsPageFooter,
    ShowcaseDocsPageHeader,
    ShowcaseDocsPageLayout,
    ShowcaseDocsSection,
  ],
  templateUrl: './translate-showcase.html',
  styleUrls: ['./translate-showcase.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TranslateShowcasePage {
  private readonly translateService = inject(SolarisTranslateService);
  private readonly document = inject(DOCUMENT);

  protected readonly breadcrumbs = TRANSLATE_SHOWCASE_BREADCRUMBS;
  protected readonly prev = TRANSLATE_SHOWCASE_PREV;
  protected readonly next = TRANSLATE_SHOWCASE_NEXT;
  protected readonly tocItems = TRANSLATE_SHOWCASE_TOC_ITEMS;

  protected readonly installCommands = TRANSLATE_SHOWCASE_INSTALL_COMMANDS;
  protected readonly importCode = TRANSLATE_SHOWCASE_IMPORT_CODE;
  protected readonly setupCode = TRANSLATE_SHOWCASE_SETUP_CODE;
  protected readonly templateCode = TRANSLATE_SHOWCASE_TEMPLATE_CODE;
  protected readonly interpolationCode = TRANSLATE_SHOWCASE_INTERPOLATION_CODE;
  protected readonly fallbackCode = TRANSLATE_SHOWCASE_FALLBACK_CODE;
  protected readonly runtimeCode = TRANSLATE_SHOWCASE_RUNTIME_CODE;

  readonly name = signal('Kaique');
  readonly count = signal(1);
  readonly customRegistered = signal(false);

  readonly locales: readonly string[] = ['pt-BR', 'en-US', 'es-419'];
  readonly activeLocale = this.translateService.locale;

  readonly greeting = computed(() =>
    this.translateService.translate('translate.demo.greeting', {
      name: this.name(),
    }),
  );

  readonly itemsText = computed(() => {
    const total = this.count();
    return total === 1
      ? this.translateService.translate('translate.demo.items.singular')
      : this.translateService.translate('translate.demo.items.plural', {
          count: total,
        });
  });

  readonly fallbackText = computed(() =>
    this.translateService.translate(FALLBACK_ONLY_KEY),
  );

  readonly customText = computed(() =>
    this.customRegistered() ? this.translateService.translate(CUSTOM_KEY) : '',
  );

  private readonly pageActions = createShowcasePageActions(
    this.translateService,
    this.document,
    {
      translationPrefix: TRANSLATE_TRANSLATION_PREFIX,
      slug: TRANSLATE_SHOWCASE_SLUG,
      importCode: TRANSLATE_SHOWCASE_IMPORT_CODE,
    },
  );

  protected copyPageAsMarkdown(): void {
    this.pageActions.copyPageAsMarkdown();
  }

  protected downloadPageAsMarkdown(): void {
    this.pageActions.downloadPageAsMarkdown();
  }

  protected openInChatGpt(): void {
    this.pageActions.openInChatGpt();
  }

  protected openInClaude(): void {
    this.pageActions.openInClaude();
  }

  constructor() {
    this.translateService.addTranslations('en-US', {
      [FALLBACK_ONLY_KEY]: 'This sentence only exists in en-US.',
    });
  }

  async setLocale(locale: string): Promise<void> {
    const normalized = this.translateService.normalizeLocale(locale);
    await ensureShowcaseLocalePack(normalized, (target, dictionary) =>
      this.translateService.addTranslations(target, dictionary),
    );
    this.translateService.setLocale(normalized);
  }

  increment(): void {
    this.count.update((value) => value + 1);
  }

  decrement(): void {
    this.count.update((value) => Math.max(0, value - 1));
  }

  registerCustomKey(): void {
    const locale = this.activeLocale();
    this.translateService.addTranslations(locale, {
      [CUSTOM_KEY]: CUSTOM_TEXTS[locale] ?? CUSTOM_TEXTS['en-US'],
    });
    this.customRegistered.set(true);
  }
}
