import { InjectionToken } from '@angular/core';

export interface DropdownConfig {
  searchPlaceholder?: string;
  noResultsText?: string;
  debounceTime: number;
}

export const DEFAULT_DROPDOWN_CONFIG: DropdownConfig = {
  debounceTime: 150,
};

export const DROPDOWN_CONFIG = new InjectionToken<DropdownConfig>('DROPDOWN_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_DROPDOWN_CONFIG,
});
