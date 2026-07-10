import { InjectionToken } from '@angular/core';
import { Lang } from './i18n.types';

export interface I18nConfig {
  defaultLang: Lang;
  storageKey: string;
}

export const DEFAULT_I18N_CONFIG: I18nConfig = {
  defaultLang: 'ar',
  storageKey: 'app_lang',
};

export const I18N_CONFIG = new InjectionToken<I18nConfig>('I18N_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_I18N_CONFIG,
});