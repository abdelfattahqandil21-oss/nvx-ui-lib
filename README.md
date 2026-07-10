# nvx-ui

Arabic/English Angular component library — Tailwind v4, i18n, dark mode, RTL, reactive forms, CDK Overlay.

## Install

```bash
npm install nvx-ui
```

Auto-installs `@angular/cdk` and `@lucide/angular` (icons).
You also need Tailwind v4:

```bash
npm install tailwindcss @tailwindcss/postcss postcss
```

## Quick Setup

### `angular.json`

```json
"builder": "@angular/build:application"
```

### `.postcssrc.json`

```json
{
  "plugins": { "@tailwindcss/postcss": {} }
}
```

### `src/styles.css`

```css
@import "nvx-ui/index.css";
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-surface: oklch(100% 0 0);
  --color-text: oklch(14.48% 0 0);
  --color-border: oklch(87% 0 0);
  --color-primary: oklch(0.62 0.24 30);
  --color-danger: oklch(0.64 0.28 210);
  --color-gray-100: oklch(96% 0 0);
  --color-gray-800: oklch(27% 0 0);
  --color-gray-500: oklch(55% 0 0);
}

.dark {
  --color-surface: oklch(14.48% 0 0);
  --color-text: oklch(98.50% 0 0);
  --color-border: oklch(30% 0 0);
}
```

No manual `@source` — the library ships it inside `index.css`.

### `app.config.ts`

```typescript
import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { I18N_CONFIG, VIEW_TRANSITION_CONFIG } from 'nvx-ui/core';
import { MULTISELECT_CONFIG } from 'nvx-ui/multiselect';
import { DROPDOWN_CONFIG } from 'nvx-ui/dropdown';
import { AUTOCOMPLETE_CONFIG } from 'nvx-ui/autocomplete';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),

    { provide: I18N_CONFIG, useValue: { defaultLang: 'ar', storageKey: 'app_lang' } },
    { provide: VIEW_TRANSITION_CONFIG, useValue: { disabled: true } },
    { provide: MULTISELECT_CONFIG, useValue: { maxDisplayItems: 3, searchPlaceholder: 'ابحث...', debounceTime: 200 } },
    { provide: DROPDOWN_CONFIG, useValue: { searchPlaceholder: 'ابحث...', debounceTime: 200 } },
    { provide: AUTOCOMPLETE_CONFIG, useValue: { noResultsText: 'لا توجد نتائج', debounceTime: 200 } },
  ],
};
```

---

## Entry Points Architecture

| Entry Point | Import Path | Contents |
|-------------|-------------|----------|
| **core** | `nvx-ui/core` | `TranslationService`, `ThemeService`, `ViewTransitionService`, `I18N_CONFIG`, `VIEW_TRANSITION_CONFIG` |
| **forms** | `nvx-ui/forms` | `CvaBase`, `FormField`, `createForm`, `FormFieldDirective` |
| **autocomplete** | `nvx-ui/autocomplete` | `AutocompleteComponent` |
| **input** | `nvx-ui/input` | `InputComponent`, `CvaBase`, `FormField`, `createForm` |
| **checkbox** | `nvx-ui/checkbox` | `CheckboxComponent` |
| **date-input** | `nvx-ui/date-input` | `DateInputComponent` |
| **dropdown** | `nvx-ui/dropdown` | `DropdownComponent`, `DROPDOWN_CONFIG`, `DropdownOption`, `DropdownTransform` |
| **error-message** | `nvx-ui/error-message` | `ErrorMessageComponent` |
| **file-input** | `nvx-ui/file-input` | `FileInputComponent` |
| **lang-toggle** | `nvx-ui/lang-toggle` | `LangToggleComponent` *(also re-exports `TranslationService`, `I18N_CONFIG`, `VIEW_TRANSITION_CONFIG`)* |
| **multiselect** | `nvx-ui/multiselect` | `MultiselectComponent`, `MULTISELECT_CONFIG` |
| **national-id-input** | `nvx-ui/national-id-input` | `NationalIdInputComponent` |
| **phone-input** | `nvx-ui/phone-input` | `PhoneInputComponent` |
| **radio-group** | `nvx-ui/radio-group` | `RadioGroupComponent`, `RadioOptionComponent` |
| **textarea** | `nvx-ui/textarea` | `TextareaComponent` |
| **theme-toggle** | `nvx-ui/theme-toggle` | `ThemeToggleComponent` *(also re-exports `VIEW_TRANSITION_CONFIG`)* |
| **toggle** | `nvx-ui/toggle` | `ToggleComponent` |
| **main barrel** | `nvx-ui` | All components bundled together (use only for prototyping, not in production) |

> **Do NOT import from the main barrel (`nvx-ui`) AND individual entries in the same app** — component ID collision (NG0912). Pick one style and stick to it.

---

## Config Tokens

### `I18N_CONFIG` (from `nvx-ui/core` or `nvx-ui/lang-toggle`)

```typescript
interface I18nConfig {
  defaultLang: 'ar' | 'en';   // default: 'ar'
  storageKey: string;           // default: 'app_lang'
}
```

### `VIEW_TRANSITION_CONFIG` (from `nvx-ui/core`, `nvx-ui/lang-toggle`, or `nvx-ui/theme-toggle`)

```typescript
interface ViewTransitionConfig {
  disabled?: boolean;   // default: false — set to true to disable circle-reveal animation
}
```

### `DROPDOWN_CONFIG` (from `nvx-ui/dropdown`)

```typescript
interface DropdownConfig {
  searchPlaceholder?: string;   // custom search placeholder (falls back to i18n)
  noResultsText?: string;        // custom "no results" text (falls back to i18n)
  debounceTime: number;          // default: 150
}
```

### `MULTISELECT_CONFIG` (from `nvx-ui/multiselect`)

```typescript
interface MultiselectConfig {
  searchPlaceholder?: string;   // custom search placeholder
  noResultsText?: string;        // custom "no results" text
  maxDisplayItems?: number;      // default: 2 — max chips before "+N more"
  debounceTime?: number;         // default: 150
}
```

### `AUTOCOMPLETE_CONFIG` (from `nvx-ui/autocomplete`)

```typescript
interface AutocompleteConfig {
  noResultsText?: string;   // custom "no results" text (falls back to i18n)
  debounceTime?: number;     // default: 150
}
```

---

## Services

### `TranslationService`

```typescript
import { TranslationService } from 'nvx-ui/core';

t = inject(TranslationService);
t.translate('مرحباً', 'Hello');    // returns ar/en based on current lang
t.toggle();                         // ar ↔ en
t.setLang('en');                    // force language
t.currentLang();                    // Signal<'ar' | 'en'>
t.dir();                            // Signal<'rtl' | 'ltr'>
t.isRtl();                          // Signal<boolean>
```

### `ThemeService`

```typescript
import { ThemeService } from 'nvx-ui/core';

theme = inject(ThemeService);
theme.toggle();                      // light ↔ dark
theme.setTheme('dark');
theme.isDark();                      // Signal<boolean>
theme.currentTheme();                // Signal<'light' | 'dark'>
```

Persists to localStorage, applies `.dark` class on `<html>`.

### `ViewTransitionService`

```typescript
import { ViewTransitionService } from 'nvx-ui/core';

vt = inject(ViewTransitionService);
vt.start(() => { /* DOM changes */ }, x?, y?);  // circle-reveal animation
vt.isTransitioning();                            // Signal<boolean>
```

---

## Form System

### `createForm` + `FormField`

```typescript
import { createForm } from 'nvx-ui/forms';  // or 'nvx-ui/input'

fields = createForm({
  name: ['', Validators.required],
  email: ['', [Validators.required, Validators.email]],
  phone: ['', []],
  age: [0, [Validators.min(18), Validators.max(99)]],
});

fields.group               // FormGroup
fields.name                // FormField<string>
fields.name.value          // Signal<string>
fields.name.showError()    // Signal<boolean> — invalid && touched
fields.name.activeErrors() // Signal<{ar: string, en: string}[]>
fields.name.hint()         // Signal<{ar, en} | null>
fields.submit()            // boolean — marks all touched, returns validity
```

### Custom error messages

```typescript
fields = createForm({
  name: ['', Validators.required, {
    required: { ar: 'الاسم مطلوب', en: 'Name is required' }
  }],
  age: [0, [Validators.min(18), Validators.max(99)], {
    min: { ar: 'يجب أن يكون 18 على الأقل', en: 'Must be at least 18' },
    max: { ar: 'يجب أن يكون 99 على الأكثر', en: 'Must be at most 99' },
  }],
});
```

### `appField` Directive

Wires `blurred` and `focusedChange` from any form control to `FormField`:

```html
<app-input formControlName="name" [appField]="fields.name" />
<app-phone-input formControlName="phone" [appField]="fields.phone" />
<app-national-id-input formControlName="nationalId" [appField]="fields.nationalId" />
<app-textarea formControlName="bio" [appField]="fields.bio" />
<app-toggle formControlName="agree" [appField]="fields.agree" />
<app-date-input formControlName="dob" [appField]="fields.dob" />
<app-file-input formControlName="avatar" [appField]="fields.avatar" />
<app-radio-group formControlName="gender" [appField]="fields.gender" />
```

Import: `FormFieldDirective` from `nvx-ui/forms` (or `nvx-ui/input`).

---

## Components

All form components (`app-input`, `app-phone-input`, `app-national-id-input`, `app-textarea`, `app-toggle`, `app-checkbox`, `app-date-input`, `app-file-input`, `app-radio-group`) inherit these **CvaBase** inputs/outputs:

| Input | Type | Default | Description |
|-------|------|---------|-------------|
| `label` | `string` | — | Visible label text |
| `hint` | `string` | — | Helper hint text |
| `disabled` | `boolean` | `false` | Whether the control is disabled |
| `withError` | `boolean` | `false` | Show error visual state |
| `errorId` | `string` | — | ID for `aria-describedby` |
| `required` | `boolean` | `false` | Whether field is required |

| Output | Type | Description |
|--------|------|-------------|
| `blurred` | `void` | Emitted on blur |
| `focusedChange` | `boolean` | `true` on focus, `false` on blur |

---

### `<app-input>`

```html
<app-input formControlName="name" label="Name" placeholder="Enter name" />
<app-input type="password" label="Password" showPasswordToggle />
<app-input label="Email" clearable placeholder="user@example.com" />
```

| Input | Type | Default |
|-------|------|---------|
| `type` | `'text' \| 'password'` | `'text'` |
| `placeholder` | `string` | — |
| `showPasswordToggle` | `boolean` | `false` |
| `clearable` | `boolean` | `false` |
| `autocomplete` | `string` | `'on'` |
| `class` | `string` | forwarded to native input |

**Slots:** `prefix` (e.g. `$`), `suffix` (e.g. `.00`)

---

### `<app-phone-input>`

Egyptian phone — numeric only, max 11 digits, strips non-digits.
Validation pattern: `/^01[0125]\d{8}$/`

```html
<app-phone-input formControlName="phone" label="Phone" placeholder="01xxxxxxxxx" />
```

| Input | Type | Default |
|-------|------|---------|
| `placeholder` | `string` | `'01xxxxxxxxx'` |

---

### `<app-national-id-input>`

Egyptian national ID — numeric only, max 14 digits.
Validation pattern: `/^[23]\d{13}$/` + birth date validation (including leap year).

```html
<app-national-id-input formControlName="nationalId" label="National ID" placeholder="xxxxxxxxxxxxxx" />
```

| Input | Type | Default |
|-------|------|---------|
| `placeholder` | `string` | `'xxxxxxxxxxxxxxxx'` |

---

### `<app-textarea>`

```html
<app-textarea formControlName="bio" label="Bio" rows="4" resize="vertical" />
```

| Input | Type | Default |
|-------|------|---------|
| `placeholder` | `string` | — |
| `rows` | `number` | `4` |
| `resize` | `'none' \| 'vertical' \| 'horizontal' \| 'both'` | `'vertical'` |

---

### `<app-toggle>`

```html
<app-toggle formControlName="agree" label="Accept terms" />
```

No additional inputs beyond CvaBase.

---

### `<app-checkbox>`

```html
<app-checkbox formControlName="agree" label="I agree" />
<app-checkbox label="Select all" [indeterminate]="true" />
```

| Input | Type | Default |
|-------|------|---------|
| `indeterminate` | `boolean` | `false` |

---

### `<app-radio-group>` + `<app-radio-option>`

```html
<app-radio-group formControlName="gender" label="Gender">
  <app-radio-option value="male" label="Male" />
  <app-radio-option value="female" label="Female" />
</app-radio-group>
```

**RadioGroup inputs:** `label`, `disabled` (plus all CvaBase inputs)

**RadioOption inputs:**

| Input | Type | Default |
|-------|------|---------|
| `value` | `any` | — |
| `label` | `string` | — |
| `disabled` | `boolean` | `false` |

---

### `<app-date-input>`

CDK Overlay calendar — keyboard nav (←↑↓→), month/year panels, disabled dates.

```html
<app-date-input formControlName="dob" label="Date of Birth" [disabledDate]="disableWeekends" />
```

```typescript
disableWeekends = (date: Date) => date.getDay() === 0 || date.getDay() === 6;
```

| Input | Type | Default |
|-------|------|---------|
| `placeholder` | `string` | — |
| `disabledDate` | `(date: Date) => boolean` | — |
| `clearable` | `boolean` | `false` |

Value type: `string` (ISO format `YYYY-MM-DD`).

---

### `<app-file-input>`

Drag-drop + click, image preview, file validation.

```html
<app-file-input formControlName="avatar" label="Upload Avatar" accept="image/*" />
```

| Input | Type | Default |
|-------|------|---------|
| `accept` | `string` | — |

Value type: `File | null`.

---

### `<app-dropdown>`

Searchable select with CDK Overlay, keyboard nav, i18n labels.
Supports both pre-built options and raw data with transform.

```typescript
import { type DropdownOption } from 'nvx-ui/dropdown';

options: DropdownOption[] = [
  { value: 1, labelAr: 'خيار 1', labelEn: 'Option 1' },
];
```

```html
<!-- With pre-built options -->
<app-dropdown [options]="options" placeholder="Select..." [(value)]="selected" />

<!-- With raw data + transform -->
<app-dropdown [data]="users" [transform]="userToOption" />
```

```typescript
userToOption = (user: User): DropdownOption => ({
  value: user.id,
  labelAr: user.nameAr,
  labelEn: user.nameEn,
});
```

| Input | Type | Default |
|-------|------|---------|
| `options` | `DropdownOption[]` | `[]` |
| `data` | `any[]` | — |
| `transform` | `(item) => DropdownOption` | — |
| `placeholder` | `string` | translates to `"اختر..."`/`"Select..."` |
| `value` | `any` | — (two-way binding: `[(value)]`) |
| `disabled` | `boolean` | `false` |
| `required` | `boolean` | `false` |
| `clearable` | `boolean` | `false` |
| `errorId` | `string` | — |
| `loading` | `boolean` | `false` |
| `class` | `string` | forwarded to trigger button |

**Output:** `valueChange`

**Config:** `DROPDOWN_CONFIG` — `{ searchPlaceholder?, noResultsText?, debounceTime }`

---

### `<app-multiselect>`

Checkbox options with chips, "+N more" overflow, search.

```html
<!-- Event binding -->
<app-multiselect [options]="options" [value]="selectedValues" (valueChange)="onSelectionChange($event)" />

<!-- With raw data + transform -->
<app-multiselect [data]="items" [transform]="itemToOption" [value]="selectedIds" (valueChange)="selectedIds = $event" />

<!-- With Select All -->
<app-multiselect [options]="options" [value]="selectedValues" [selectAll]="true" (valueChange)="selectedValues = $event" />
```

> **Important:** You must pass `[value]` alongside `(valueChange)` so the component's internal effect stays in sync. Without `[value]`, the selection resets on every change detection cycle.

| Input | Type | Default |
|-------|------|---------|
| `options` | `DropdownOption[]` | `[]` |
| `data` | `any[]` | — |
| `transform` | `(item) => DropdownOption` | — |
| `value` | `any[]` | `[]` |
| `disabled` | `boolean` | `false` |
| `required` | `boolean` | `false` |
| `errorId` | `string` | — |
| `selectAll` | `boolean` | `false` |
| `loading` | `boolean` | `false` |

**Output:** `valueChange` — emits `any[]`

**Config:** `MULTISELECT_CONFIG` — `{ maxDisplayItems, searchPlaceholder?, noResultsText?, debounceTime? }`

---

### `<app-autocomplete>`

Searchable input with CDK Overlay dropdown, keyboard nav, clearable, loading state.

```typescript
import { type DropdownOption } from 'nvx-ui/autocomplete';

options: DropdownOption[] = [
  { value: 'eg', labelAr: 'مصر', labelEn: 'Egypt' },
  { value: 'sa', labelAr: 'السعودية', labelEn: 'Saudi Arabia' },
];
```

```html
<!-- With pre-built options -->
<app-autocomplete [options]="options" [(value)]="selectedCountry" placeholder="Search country..." />

<!-- With raw data + transform -->
<app-autocomplete [data]="cities" [transform]="cityToOption" placeholder="Search city..." />
```

| Input | Type | Default |
|-------|------|---------|
| `options` | `DropdownOption[]` | `[]` |
| `data` | `any[]` | — |
| `transform` | `(item) => DropdownOption` | — |
| `placeholder` | `string` | — |
| `value` | `any` | — (two-way binding: `[(value)]`) |
| `disabled` | `boolean` | `false` |
| `required` | `boolean` | `false` |
| `clearable` | `boolean` | `false` |
| `errorId` | `string` | — |
| `loading` | `boolean` | `false` |
| `class` | `string` | forwarded to host |

**Output:** `valueChange`

**Config:** `AUTOCOMPLETE_CONFIG` — `{ noResultsText?, debounceTime? }`

---

### `<app-error-message>`

```html
<app-error-message [errors]="fields.name.activeErrors()" />
```

| Input | Type | Default |
|-------|------|---------|
| `errors` | `{ ar: string; en: string }[]` | `[]` |
| `visible` | `boolean` | `false` |

---

### `<app-lang-toggle>`

```html
<app-lang-toggle />   <!-- no inputs/outputs — auto toggles via TranslationService -->
```

Triggers 3D page-flip view transition (when `ViewTransitionConfig.disabled` is `false`).

---

### `<app-theme-toggle>`

```html
<app-theme-toggle />  <!-- no inputs/outputs — auto toggles via ThemeService -->
```

Triggers circle-reveal view transition (when `ViewTransitionConfig.disabled` is `false`).

---

## Demo

### `app.ts`

```typescript
import { Component, inject } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslationService } from 'nvx-ui/core';
import { createForm, FormFieldDirective } from 'nvx-ui/input';
import { InputComponent } from 'nvx-ui/input';
import { PhoneInputComponent } from 'nvx-ui/phone-input';
import { NationalIdInputComponent } from 'nvx-ui/national-id-input';
import { TextareaComponent } from 'nvx-ui/textarea';
import { ToggleComponent } from 'nvx-ui/toggle';
import { CheckboxComponent } from 'nvx-ui/checkbox';
import { RadioGroupComponent, RadioOptionComponent } from 'nvx-ui/radio-group';
import { DateInputComponent } from 'nvx-ui/date-input';
import { FileInputComponent } from 'nvx-ui/file-input';
import { DropdownComponent, type DropdownOption } from 'nvx-ui/dropdown';
import { MultiselectComponent } from 'nvx-ui/multiselect';
import { AutocompleteComponent } from 'nvx-ui/autocomplete';
import { LangToggleComponent } from 'nvx-ui/lang-toggle';
import { ThemeToggleComponent } from 'nvx-ui/theme-toggle';
import { ErrorMessageComponent } from 'nvx-ui/error-message';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    ReactiveFormsModule, JsonPipe,
    InputComponent, PhoneInputComponent, NationalIdInputComponent,
    TextareaComponent, ToggleComponent, CheckboxComponent,
    RadioGroupComponent, RadioOptionComponent, DateInputComponent,
    FileInputComponent, DropdownComponent, MultiselectComponent,
    AutocompleteComponent, LangToggleComponent, ThemeToggleComponent,
    ErrorMessageComponent, FormFieldDirective,
  ],
  template: `<!-- see app.html below -->`,
})
export class App {
  t = inject(TranslationService);

  fields = createForm({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', []],
    nationalId: ['', []],
    bio: ['', []],
    agree: [false, []],
    newsletter: [false, []],
    gender: ['male', []],
    dob: ['', []],
    avatar: [null, []],
  });

  genders: DropdownOption[] = [
    { value: 'male', labelAr: 'ذكر', labelEn: 'Male' },
    { value: 'female', labelAr: 'أنثى', labelEn: 'Female' },
  ];

  selectedGender: string = '';
  selectedCountries: string[] = [];
  searchCountry: string = '';

  countries: DropdownOption[] = [
    { value: 'eg', labelAr: 'مصر', labelEn: 'Egypt' },
    { value: 'sa', labelAr: 'السعودية', labelEn: 'Saudi Arabia' },
    { value: 'ae', labelAr: 'الإمارات', labelEn: 'UAE' },
  ];

  submit(): void {
    if (this.fields.submit()) console.log('valid', this.fields.group.value);
  }
}
```

### `app.html`

```html
<div class="min-h-screen bg-surface text-text transition-colors">
  <div class="mx-auto max-w-2xl p-6 space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">{{ t.translate('nvx-ui', 'nvx-ui') }}</h1>
      <div class="flex gap-2">
        <app-theme-toggle />
        <app-lang-toggle />
      </div>
    </div>

    <form [formGroup]="fields.group" (ngSubmit)="submit()" class="space-y-4">
      <app-input formControlName="name"
        [label]="t.translate('الاسم', 'Name')"
        [placeholder]="t.translate('ادخل اسمك', 'Enter your name')"
        [appField]="fields.name" />
      <app-error-message [errors]="fields.name.activeErrors()" />

      <app-phone-input formControlName="phone"
        [label]="t.translate('الهاتف', 'Phone')"
        [appField]="fields.phone" />
      <app-error-message [errors]="fields.phone.activeErrors()" />

      <app-national-id-input formControlName="nationalId"
        [label]="t.translate('الرقم القومي', 'National ID')"
        [appField]="fields.nationalId" />
      <app-error-message [errors]="fields.nationalId.activeErrors()" />

      <app-textarea formControlName="bio"
        [label]="t.translate('نبذة', 'Bio')"
        [appField]="fields.bio" />

      <app-toggle formControlName="agree"
        [label]="t.translate('أوافق على الشروط', 'I agree')"
        [appField]="fields.agree" />

      <app-checkbox formControlName="newsletter"
        [label]="t.translate('اشتراك في النشرة', 'Subscribe to newsletter')" />

      <app-radio-group formControlName="gender"
        [label]="t.translate('الجنس', 'Gender')"
        [appField]="fields.gender">
        <app-radio-option value="male"
          [label]="t.translate('ذكر', 'Male')" />
        <app-radio-option value="female"
          [label]="t.translate('أنثى', 'Female')" />
      </app-radio-group>

      <app-date-input formControlName="dob"
        [label]="t.translate('تاريخ الميلاد', 'Date of Birth')"
        [appField]="fields.dob" />
      <app-error-message [errors]="fields.dob.activeErrors()" />

      <app-file-input formControlName="avatar"
        [label]="t.translate('الصورة الشخصية', 'Avatar')"
        accept="image/*"
        [appField]="fields.avatar" />

      <app-dropdown [options]="genders"
        [(value)]="selectedGender"
        [placeholder]="t.translate('اختر...', 'Select...')" />

      <app-multiselect [options]="countries"
        [value]="selectedCountries"
        [selectAll]="true"
        (valueChange)="selectedCountries = $event"
        [placeholder]="t.translate('اختر الدول...', 'Select countries...')" />

      <app-autocomplete [options]="countries"
        [(value)]="searchCountry"
        [placeholder]="t.translate('ابحث عن دولة...', 'Search country...')" />

      <pre>{{ fields.group.value | json }}</pre>

      <button type="submit"
        class="rounded bg-primary px-6 py-2 text-white font-medium hover:opacity-90">
        {{ t.translate('إرسال', 'Submit') }}
      </button>
    </form>
  </div>
</div>
```

---

## API Reference

| Component | Selector | Form Value |
|-----------|----------|-----------|
| InputComponent | `app-input` | `string` |
| PhoneInputComponent | `app-phone-input` | `string` |
| NationalIdInputComponent | `app-national-id-input` | `string` |
| TextareaComponent | `app-textarea` | `string` |
| ToggleComponent | `app-toggle` | `boolean` |
| CheckboxComponent | `app-checkbox` | `boolean` |
| RadioGroupComponent | `app-radio-group` | `any` |
| DateInputComponent | `app-date-input` | `string` (ISO) |
| FileInputComponent | `app-file-input` | `File \| null` |
| DropdownComponent | `app-dropdown` | — |
| MultiselectComponent | `app-multiselect` | — |
| AutocompleteComponent | `app-autocomplete` | — |
| ErrorMessageComponent | `app-error-message` | — |
| LangToggleComponent | `app-lang-toggle` | — |
| ThemeToggleComponent | `app-theme-toggle` | — |

| Directive | Selector |
|-----------|----------|
| FormFieldDirective | `[appField]` |

| Service | Entry Point |
|---------|-------------|
| `TranslationService` | `nvx-ui/core` |
| `ThemeService` | `nvx-ui/core` |
| `ViewTransitionService` | `nvx-ui/core` |

| Injection Token | Entry Point |
|-----------------|-------------|
| `I18N_CONFIG` | `nvx-ui/core` |
| `VIEW_TRANSITION_CONFIG` | `nvx-ui/core` |
| `DROPDOWN_CONFIG` | `nvx-ui/dropdown` |
| `MULTISELECT_CONFIG` | `nvx-ui/multiselect` |
| `AUTOCOMPLETE_CONFIG` | `nvx-ui/autocomplete` |
