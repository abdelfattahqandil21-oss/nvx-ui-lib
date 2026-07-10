import { Injectable, signal, computed, effect } from '@angular/core';

/** Supported color themes: light and dark. */
export type Theme = 'light' | 'dark';

/** Root-scoped service that manages the application color theme (light/dark) and persists the preference. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  /** Key used to persist the theme in `localStorage`. */
  private readonly storageKey = 'nvx_theme';
  /** Reactive signal holding the current theme value. */
  private readonly theme = signal<Theme>(this.loadTheme());

  /** Read-only signal that exposes the current theme to consumers. */
  readonly currentTheme = this.theme.asReadonly();
  /** Computed boolean indicating whether the current theme is dark. */
  readonly isDark = computed(() => this.theme() === 'dark');

  constructor() {
    effect(() => {
      const t = this.theme();
      document.documentElement.classList.toggle('dark', t === 'dark');
      localStorage.setItem(this.storageKey, t);
    });
  }

  /** Toggles the theme between light and dark. */
  toggle(): void {
    this.theme.update((t) => (t === 'dark' ? 'light' : 'dark'));
  }

  /**
   * Sets the theme to a specific value.
   * @param t - The theme to set (`'light'` or `'dark'`).
   */
  setTheme(t: Theme): void {
    this.theme.set(t);
  }

  /**
   * Loads the persisted theme from `localStorage`, falling back to the system preference.
   * @returns The stored theme, the system preference, or `'light'` as the default.
   */
  private loadTheme(): Theme {
    const stored = localStorage.getItem(this.storageKey);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
