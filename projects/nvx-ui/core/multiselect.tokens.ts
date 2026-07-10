import { InjectionToken } from '@angular/core';

export interface MultiselectConfig {
  searchPlaceholder?: string;
  noResultsText?: string;
  maxDisplayItems?: number;
  debounceTime?: number;
}

export const DEFAULT_MULTISELECT_CONFIG: MultiselectConfig = {
  maxDisplayItems: 2,
  debounceTime: 150,
};

export const MULTISELECT_CONFIG = new InjectionToken<MultiselectConfig>('MULTISELECT_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_MULTISELECT_CONFIG,
});
