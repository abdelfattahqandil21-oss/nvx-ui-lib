import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { Lang, Direction } from './i18n.types';
import { I18N_CONFIG } from './i18n.tokens';

/** Root-scoped service that manages the application language (Arabic/English) and text direction. */
@Injectable({ providedIn: 'root' })
export class TranslationService {
  /** Injected i18n configuration object (storage key, default language). */
  private readonly config = inject(I18N_CONFIG);

  /** Reactive signal holding the current language. Defaults to the stored or configured default. */
  private readonly lang = signal<Lang>(this.loadLang());

  /** Read-only signal that exposes the current language to consumers. */
  readonly currentLang = this.lang.asReadonly();
  /** Computed text direction: `'rtl'` for Arabic, `'ltr'` for English. */
  readonly dir = computed<Direction>(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));
  /** Computed boolean indicating whether the current language is Arabic (`true`) or English (`false`). */
  readonly isRtl = computed(() => this.lang() === 'ar');

  constructor() {
    effect(() => {
      const l = this.lang();
      document.documentElement.lang = l;
      document.documentElement.dir = this.dir();
      localStorage.setItem(this.config.storageKey, l);
    });
  }

  /**
   * Returns the Arabic or English string based on the current language.
   * @param ar - Arabic text.
   * @param en - English text.
   * @returns The translated string.
   */
  translate(ar: string, en: string): string {
    return this.lang() === 'ar' ? ar : en;
  }

  /** Toggles the language between Arabic and English. */
  toggle(): void {
    this.lang.update((l) => (l === 'ar' ? 'en' : 'ar'));
  }

  /**
   * Sets the language to a specific value.
   * @param l - The language to set (`'ar'` or `'en'`).
   */
  setLang(l: Lang): void {
    this.lang.set(l);
  }

  /**
   * Reads the persisted language from `localStorage`, falling back to the configured default.
   * @returns The stored language or the configuration default.
   */
  private loadLang(): Lang {
    const stored = localStorage.getItem(this.config.storageKey);
    return stored === 'en' || stored === 'ar' ? stored : this.config.defaultLang;
  }
}