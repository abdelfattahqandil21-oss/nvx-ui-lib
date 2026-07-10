import { InjectionToken } from '@angular/core';

export interface AutocompleteConfig {
  noResultsText?: string;
  debounceTime?: number;
}

export const DEFAULT_AUTOCOMPLETE_CONFIG: AutocompleteConfig = {
  debounceTime: 150,
};

export const AUTOCOMPLETE_CONFIG = new InjectionToken<AutocompleteConfig>('AUTOCOMPLETE_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_AUTOCOMPLETE_CONFIG,
});
