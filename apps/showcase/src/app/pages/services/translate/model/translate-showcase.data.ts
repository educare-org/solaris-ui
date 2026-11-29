import type {
  ShowcaseDocsBreadcrumb,
  ShowcaseDocsPageNav,
} from '../../../../shell/docs-page-header/docs-page-header';
import type { ShowcaseTocItem } from '../../../../shell/docs-on-this-page/model/toc-item';

import { SHOWCASE_INSTALL_COMMANDS } from '../../../shared/showcase-page-utils';

export const TRANSLATE_SHOWCASE_SLUG = 'translate';
export const TRANSLATE_TRANSLATION_PREFIX = 'translate';

export const TRANSLATE_SHOWCASE_BREADCRUMBS: readonly ShowcaseDocsBreadcrumb[] =
  [
    { labelKey: 'shell.sidebar.section.services', route: '/introduction' },
    { labelKey: 'shell.sidebar.item.translate' },
  ];

export const TRANSLATE_SHOWCASE_PREV: ShowcaseDocsPageNav = {
  labelKey: 'shell.sidebar.item.toast',
  route: '/services/toast',
};

export const TRANSLATE_SHOWCASE_NEXT: ShowcaseDocsPageNav = {
  labelKey: 'shell.sidebar.item.introduction',
  route: '/introduction',
};

export const TRANSLATE_SHOWCASE_TOC_ITEMS: readonly ShowcaseTocItem[] = [
  { anchor: 'examples', labelKey: 'translate.section.examples' },
  { anchor: 'interpolation', labelKey: 'translate.section.interpolation' },
  { anchor: 'fallback', labelKey: 'translate.section.fallback' },
  { anchor: 'runtime', labelKey: 'translate.section.runtime' },
  { anchor: 'installation', labelKey: 'translate.section.installation' },
  { anchor: 'props', labelKey: 'translate.section.props' },
];

export const TRANSLATE_SHOWCASE_INSTALL_COMMANDS = SHOWCASE_INSTALL_COMMANDS;

export const TRANSLATE_SHOWCASE_IMPORT_CODE = `import {
  SolarisTranslateService,
  provideSolarisTranslate,
} from '@solaris-ui/angular';`;

export const TRANSLATE_SHOWCASE_SETUP_CODE = [
  'provideSolarisTranslate({',
  "  locale: 'en-US',",
  "  fallbackLocale: 'pt-BR',",
  '  translations: TRANSLATIONS,',
  '});',
].join('\n');

export const TRANSLATE_SHOWCASE_TEMPLATE_CODE = [
  "<h1>{{ 'translate.title' | translate }}</h1>",
].join('\n');

export const TRANSLATE_SHOWCASE_INTERPOLATION_CODE = [
  "this.translateService.translate('translate.demo.greeting', {",
  "  name: 'Kaique',",
  '});',
  '// → "Olá, Kaique!" (pt-BR)',
  '',
  'this.translateService.translate(',
  '  total === 1',
  "    ? 'translate.demo.items.singular'",
  "    : 'translate.demo.items.plural',",
  '  { count: total },',
  ');',
].join('\n');

export const TRANSLATE_SHOWCASE_FALLBACK_CODE = [
  "this.translateService.translate('translate.demo.onlyEn');",
  "// → 'This sentence only exists in en-US.'",
  '// Missing in pt-BR: resolved via fallbackLocale → en-US.',
].join('\n');

export const TRANSLATE_SHOWCASE_RUNTIME_CODE = [
  'this.translateService.addTranslations(locale, {',
  "  [CUSTOM_KEY]: 'Chave registrada em runtime para o locale atual.',",
  '});',
].join('\n');
