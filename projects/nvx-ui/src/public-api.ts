export { TranslationService } from './lib/core/i18n/i18n.service';
export { I18N_CONFIG, DEFAULT_I18N_CONFIG } from './lib/core/i18n/i18n.tokens';
export type { I18nConfig } from './lib/core/i18n/i18n.tokens';
export type { Lang, Direction } from './lib/core/i18n/i18n.types';

export { ThemeService } from './lib/core/theme/theme.service';
export type { Theme } from './lib/core/theme/theme.service';

export { ViewTransitionService } from './lib/core/view-transition/view-transition.service';
export { VIEW_TRANSITION_CONFIG, DEFAULT_VIEW_TRANSITION_CONFIG } from './lib/core/view-transition/view-transition.tokens';
export type { ViewTransitionConfig } from './lib/core/view-transition/view-transition.tokens';

export { DropdownComponent } from './lib/shared/ui/dropdown/dropdown.component';
export type { DropdownOption, DropdownTransform } from './lib/shared/ui/dropdown/dropdown.types';
export { DROPDOWN_CONFIG } from './lib/shared/ui/dropdown/dropdown.tokens';
export type { DropdownConfig } from './lib/shared/ui/dropdown/dropdown.tokens';

export { MultiselectComponent } from './lib/shared/ui/multiselect/multiselect.component';
export { MULTISELECT_CONFIG } from './lib/shared/ui/multiselect/multiselect.tokens';
export type { MultiselectConfig } from './lib/shared/ui/multiselect/multiselect.tokens';

export { InputComponent } from './lib/shared/ui/form/input/input.component';
export { PhoneInputComponent } from './lib/shared/ui/form/phone/phone-input.component';
export { NationalIdInputComponent } from './lib/shared/ui/form/national-id/national-id-input.component';
export { TextareaComponent } from './lib/shared/ui/form/textarea/textarea.component';
export { ToggleComponent } from './lib/shared/ui/form/toggle/toggle.component';
export { CheckboxComponent } from './lib/shared/ui/form/checkbox/checkbox.component';
export { RadioGroupComponent } from './lib/shared/ui/form/radio/radio-group.component';
export { RadioOptionComponent } from './lib/shared/ui/form/radio/radio-option.component';
export { DateInputComponent } from './lib/shared/ui/form/date-input/date-input.component';
export { FileInputComponent } from './lib/shared/ui/form/file-input/file-input.component';
export { ErrorMessageComponent } from './lib/shared/ui/error-message/error-message.component';

export { LangToggleComponent } from './lib/shared/ui/lang-toggle/lang-toggle.component';
export { ThemeToggleComponent } from './lib/shared/ui/theme-toggle/theme-toggle.component';

export { FormField, createForm } from './lib/shared/ui/form/field';
export { FormFieldDirective } from './lib/shared/ui/form/field.directive';
export { CvaBase } from './lib/shared/ui/form/cva-base';
