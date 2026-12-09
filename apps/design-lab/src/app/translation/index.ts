import type { SolarisTranslations } from '@solaris-ui/angular';
import enUS from './en-US.json';
import ptBR from './pt-BR.json';
import es419 from './es-419.json';

export type LabTranslationKey = keyof typeof enUS;

export const LAB_TRANSLATIONS = {
  'en-US': enUS,
  'pt-BR': ptBR,
  'es-419': es419,
} satisfies SolarisTranslations;
