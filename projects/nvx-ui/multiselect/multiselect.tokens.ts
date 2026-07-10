import { InjectionToken } from '@angular/core';

/** Configuration options for the multiselect component. */
export interface MultiselectConfig {
  /** Custom placeholder text for the search input. */
  searchPlaceholder?: string;
  /** Custom text shown when no results match the search term. */
  noResultsText?: string;
  /** Maximum number of selected item chips to display before showing "+N". // أقصى عدد من الـ chips يظهر قبل ما يظهر "و +N" */
  maxDisplayItems?: number;
  /** Debounce time in milliseconds for search input. */
  debounceTime?: number;
}

/** Default configuration values for the multiselect component. */
export const DEFAULT_MULTISELECT_CONFIG: MultiselectConfig = {
  maxDisplayItems: 2,
  debounceTime: 150,
};

/** Injection token for providing a custom {@link MultiselectConfig} at the component or module level. */
export const MULTISELECT_CONFIG = new InjectionToken<MultiselectConfig>('MULTISELECT_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_MULTISELECT_CONFIG,
});
