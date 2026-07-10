import { InjectionToken } from '@angular/core';

/** Configuration options for the dropdown component. */
export interface DropdownConfig {
  /** Custom placeholder text for the search input. If not provided, the component uses automatic translation. // لو المستخدم مقالش حاجة، الـ component هيستخدم الترجمة التلقائية */
  searchPlaceholder?: string;
  /** Custom text shown when no results match the search term. */
  noResultsText?: string;
  /** Debounce time in milliseconds for search input. */
  debounceTime: number;
}

/** Default configuration values for the dropdown component. // لاحظ: searchPlaceholder و noResultsText مش موجودين هنا خالص */
export const DEFAULT_DROPDOWN_CONFIG: DropdownConfig = {
  debounceTime: 150,
};

/** Injection token for providing a custom {@link DropdownConfig} at the component or module level. */
export const DROPDOWN_CONFIG = new InjectionToken<DropdownConfig>('DROPDOWN_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_DROPDOWN_CONFIG,
});