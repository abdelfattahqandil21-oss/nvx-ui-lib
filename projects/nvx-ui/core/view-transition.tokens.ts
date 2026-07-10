import { InjectionToken } from '@angular/core';

export interface ViewTransitionConfig {
  disabled?: boolean; // لو حابب توقف كل الـ transitions (مثلاً reduced motion من السيرفر)
}

export const DEFAULT_VIEW_TRANSITION_CONFIG: ViewTransitionConfig = {
  disabled: false,
};

export const VIEW_TRANSITION_CONFIG = new InjectionToken<ViewTransitionConfig>(
  'VIEW_TRANSITION_CONFIG',
  {
    providedIn: 'root',
    factory: () => DEFAULT_VIEW_TRANSITION_CONFIG,
  }
);